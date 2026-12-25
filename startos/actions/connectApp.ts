import { type T, z } from '@start9labs/start-sdk'
import { createHash } from 'node:crypto'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { mounts } from '../mounts'

const { InputSpec, Value } = sdk

const noAdmin = 3
const connectScript = `
user = User.where(archived_at: nil).admins.order(:id).first
exit 3 unless user
# DocuSeal shows and rotates an account's first key, which must stay its own.
user.access_token
key = ENV.fetch('CONNECT_KEY')
digest = Digest::SHA256.hexdigest(key)
AccessToken.transaction do
  AccessToken.where(sha256: ENV['REPLACED_DIGEST']).where.not(sha256: digest).destroy_all
  user.access_tokens.create!(token: key) unless AccessToken.exists?(sha256: digest)
end
`

const lockedRequest = i18n('Keep the value supplied by the requesting service.')

const prefilled = (prefill: unknown) =>
  z
    .looseObject({
      packageId: z.string().optional(),
      key: z.string().optional(),
    })
    .catch({})
    .parse(prefill ?? {})

const keyValidator = z.string().regex(/^[A-Za-z0-9]{32,128}$/)

const inputSpec = InputSpec.of({
  packageId: Value.dynamicHidden(({ prefill }) =>
    z
      .string()
      .min(1)
      .refine((id) => id === prefilled(prefill).packageId, lockedRequest),
  ),
  name: Value.text({
    name: i18n('App'),
    description: i18n('The service on this server that asks for access.'),
    required: true,
    default: null,
    maxLength: 50,
  }),
  key: Value.dynamicHidden(({ prefill }) =>
    keyValidator.refine((key) => key === prefilled(prefill).key, lockedRequest),
  ),
})

export const connectApp = sdk.Action.withInput(
  'connect-app',

  async () => ({
    name: i18n('Connect an App'),
    description: i18n(
      'Give another service on this server access to DocuSeal’s API, with a key that service generated.',
    ),
    warning: i18n(
      'The service will be able to read and change everything an admin can through DocuSeal’s API.',
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'hidden',
    access: 'user',
  }),

  inputSpec,

  async ({ prefill }) => prefill ?? null,

  async ({ effects, input: { packageId, key } }) => {
    const replaced = await storeJson
      .read((s) => s.connectedApps[packageId])
      .once()
    const { exitCode, stderr } = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      mounts,
      'connect-app',
      (sub) =>
        sub.exec(['bin/rails', 'runner', connectScript], {
          cwd: '/app',
          env: { CONNECT_KEY: key, REPLACED_DIGEST: replaced ?? '' },
        }),
    )
    if (exitCode === noAdmin)
      throw new Error(
        i18n('Open DocuSeal and create your admin account, then try again.'),
      )
    if (exitCode !== 0)
      throw new Error(
        i18n('DocuSeal could not add the key: ${error}', {
          error: String(stderr).trim().slice(-500),
        }),
      )
    await storeJson.merge(effects, {
      connectedApps: {
        [packageId]: createHash('sha256').update(key).digest('hex'),
      },
    })
    return null
  },
)

/** One-shot task options for a service on this server that asks for API access with a key it generated. */
export function connectAppTask(
  packageId: T.PackageId,
  request: { name: string; key: string },
) {
  return {
    input: {
      kind: 'partial' as const,
      set: { ...request, packageId },
      accept: [{ packageId }],
    },
    when: { condition: 'input-not-matches' as const, once: true },
  }
}
