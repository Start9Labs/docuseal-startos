import { type T, z } from '@start9labs/start-sdk'
import { createHash } from 'node:crypto'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { mounts } from '../mounts'

const { InputSpec, Value } = sdk

const noAdmin = 3
const connectScript = `
user = User.active.admins.joins(:account).merge(Account.active).order(:id).first
exit ${noAdmin} unless user
# DocuSeal shows and rotates an account's first key, which must stay its own.
user.access_token
digest = ENV.fetch('DIGEST')
AccessToken.transaction do
  AccessToken.where(sha256: ENV.fetch('REPLACED').split(',')).where.not(sha256: digest).destroy_all
  unless AccessToken.exists?(sha256: digest)
    # DocuSeal looks a key up by its digest; only the service that made this one knows it.
    user.access_tokens.create!.update_column(:sha256, digest)
  end
end
`

const disconnectScript = `
AccessToken.where(sha256: ENV.fetch('REPLACED').split(',')).destroy_all
`

async function runScript(
  effects: T.Effects,
  script: string,
  env: Record<string, string>,
) {
  const { exitCode, stderr } = await sdk.SubContainer.withTemp(
    effects,
    { imageId: 'main' },
    mounts,
    'app-key',
    (sub) => sub.exec(['bin/rails', 'runner', script], { cwd: '/app', env }),
  )
  if (exitCode === noAdmin)
    throw new Error(
      i18n('Open DocuSeal and create your admin account, then try again.'),
    )
  if (exitCode !== 0)
    throw new Error(
      i18n('DocuSeal could not change the key: ${error}', {
        error: String(stderr).trim().slice(-500),
      }),
    )
}

const connectedApps = async () =>
  (await storeJson.read((s) => s.connectedApps).once()) ?? {}

const lockedRequest = i18n('Keep the value supplied by the requesting service.')

const prefilled = (prefill: unknown) =>
  z
    .looseObject({
      packageId: z.string().optional(),
      digest: z.string().optional(),
    })
    .catch({})
    .parse(prefill ?? {})

const digestValidator = z.string().regex(/^[0-9a-f]{64}$/)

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
  digest: Value.dynamicHidden(({ prefill }) =>
    digestValidator.refine(
      (digest) => digest === prefilled(prefill).digest,
      lockedRequest,
    ),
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

  async ({ effects, input: { packageId, digest } }) => {
    const apps = await connectedApps()
    if (
      Object.entries(apps).some(
        ([id, digests]) => id !== packageId && digests.includes(digest),
      )
    )
      throw new Error(i18n('Another app already uses this key.'))
    const replaced = apps[packageId] ?? []
    // Recorded before the key exists, so an interrupted run never leaves one unaccounted for.
    await storeJson.merge(effects, {
      connectedApps: { [packageId]: [...new Set([...replaced, digest])] },
    })
    await runScript(effects, connectScript, {
      DIGEST: digest,
      REPLACED: replaced.join(','),
    })
    await storeJson.merge(effects, {
      connectedApps: { [packageId]: [digest] },
    })
    return null
  },
)

export const disconnectApp = sdk.Action.withInput(
  'disconnect-app',

  async () => {
    const connected = Object.values(await connectedApps()).some(
      (digests) => digests.length,
    )
    return {
      name: i18n('Disconnect an App'),
      description: i18n(
        'Take back the API key of a service connected with Connect an App.',
      ),
      warning: i18n('The service loses access to DocuSeal at once.'),
      allowedStatuses: 'any',
      group: null,
      visibility: connected ? 'enabled' : 'hidden',
      access: 'user',
    }
  },

  InputSpec.of({
    packageId: Value.dynamicSelect(async ({ effects }) => {
      const ids = Object.entries(await connectedApps())
        .filter(([, digests]) => digests.length)
        .map(([id]) => id)
      return {
        name: i18n('App'),
        description: null,
        default: null,
        values: Object.fromEntries(
          await Promise.all(
            ids.map(async (id) => [
              id,
              (await sdk
                .getServiceManifest(effects, id, (m) => m?.title)
                .once()) ?? id,
            ]),
          ),
        ),
      }
    }),
  }),

  async () => null,

  async ({ effects, input: { packageId } }) => {
    const digests = (await connectedApps())[packageId] ?? []
    await runScript(effects, disconnectScript, { REPLACED: digests.join(',') })
    await storeJson.merge(effects, { connectedApps: { [packageId]: [] } })
    return null
  },
)

/** One-shot task options for a service on this server that asks for API access with a long random key it generated. The task carries only the key's digest. */
export function connectAppTask(
  packageId: T.PackageId,
  { name, key }: { name: string; key: string },
) {
  const digest = createHash('sha256').update(key).digest('hex')
  return {
    input: {
      kind: 'partial' as const,
      set: { name, packageId, digest },
      accept: [{ packageId, digest }],
    },
    when: { condition: 'input-not-matches' as const, once: true },
  }
}
