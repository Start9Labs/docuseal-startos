import { type T, z } from '@start9labs/start-sdk'
import { createHash } from 'node:crypto'
import { i18n } from '../i18n'
import { mounts } from '../mounts'
import { sdk } from '../sdk'

const { InputSpec, Value } = sdk

const noAdmin = 3

// DocuSeal looks a key up by its digest alone, so an app's row says whose it is in place of the key.
const appKeys = `
MARK = 'startos-app:'
def app_keys(id)
  AccessToken.find_each.select { |key| key.token.start_with?(MARK + id + ':') }
end
`

const connectScript = `
user = User.active.admins.joins(:account).merge(Account.active).order(:id).first
exit ${noAdmin} unless user
# DocuSeal shows and rotates an account's first key, which must stay its own.
user.access_token
id = ENV.fetch('PACKAGE_ID')
AccessToken.transaction do
  app_keys(id).each(&:destroy!)
  user.access_tokens
    .create!(token: MARK + id + ':' + SecureRandom.base58(AccessToken::TOKEN_LENGTH))
    .update_column(:sha256, ENV.fetch('DIGEST'))
end
`

const disconnectScript = `
AccessToken.transaction { app_keys(ENV.fetch('PACKAGE_ID')).each(&:destroy!) }
`

const listScript = `
ids = AccessToken.find_each.filter_map { |key| key.token[/\\A#{MARK}([^:]+):/, 1] }
puts JSON.generate(apps: ids.uniq)
`

async function runScript(
  effects: T.Effects,
  script: string,
  env: Record<string, string> = {},
) {
  const { exitCode, stdout, stderr } = await sdk.SubContainer.withTemp(
    effects,
    { imageId: 'main' },
    mounts,
    'app-key',
    (sub) =>
      sub.exec(['bin/rails', 'runner', appKeys + script], {
        cwd: '/app',
        env,
      }),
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
  return String(stdout)
}

const listed = z.object({ apps: z.array(z.string()) })

const digestValidator = z.string().regex(/^[0-9a-f]{64}$/)
const request = z.object({
  packageId: z.string().min(1),
  digest: digestValidator,
})

/** Names installed services by title and ID, and others by ID. */
const appNames = async (effects: T.Effects, ids: string[]) =>
  Object.fromEntries(
    await Promise.all(
      ids.map(async (id) => {
        const title = await sdk
          .getServiceManifest(effects, id, (m) => m?.title)
          .once()
        return [id, title ? `${title} (${id})` : id] as const
      }),
    ),
  )

export const connectApp = sdk.Action.withInput(
  'connect-app',

  async () => ({
    name: i18n('Connect an App'),
    description: i18n(
      'Give another service on this server access to DocuSeal’s API, with a key that service generated.',
    ),
    warning: i18n(
      'The service will be able to read and change everything an admin can through DocuSeal’s API. A key it already has is replaced.',
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'hidden',
    access: 'user',
  }),

  InputSpec.of({
    packageId: Value.dynamicSelect(async ({ effects, prefill }) => {
      const id = request.safeParse(prefill).data?.packageId
      return {
        name: i18n('App'),
        description: i18n('The service on this server that asks for access.'),
        default: id ?? null,
        values: id ? await appNames(effects, [id]) : {},
      }
    }),
    digest: Value.dynamicHidden(({ prefill }) =>
      digestValidator.refine(
        (digest) => digest === request.safeParse(prefill).data?.digest,
        i18n('Keep the value supplied by the requesting service.'),
      ),
    ),
  }),

  async ({ prefill }) => prefill ?? null,

  async ({ effects, input: { packageId, digest } }) => {
    if (!(await sdk.getServiceManifest(effects, packageId).once()))
      throw new Error(i18n('This service is no longer installed.'))
    await runScript(effects, connectScript, {
      PACKAGE_ID: packageId,
      DIGEST: digest,
    })
    return null
  },
)

export const disconnectApp = sdk.Action.withInput(
  'disconnect-app',

  async () => ({
    name: i18n('Disconnect an App'),
    description: i18n(
      'Take back the API key of a service connected with Connect an App.',
    ),
    warning: i18n('The service loses access to DocuSeal at once.'),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
    access: 'user',
  }),

  InputSpec.of({
    packageId: Value.dynamicSelect(async ({ effects }) => {
      const output = await runScript(effects, listScript)
      const { apps } = listed.parse(
        JSON.parse(output.trim().split('\n').at(-1) ?? ''),
      )
      if (!apps.length) throw new Error(i18n('No app is connected.'))
      return {
        name: i18n('App'),
        description: null,
        default: null,
        values: await appNames(effects, apps),
      }
    }),
  }),

  async () => null,

  async ({ effects, input: { packageId } }) => {
    await runScript(effects, disconnectScript, { PACKAGE_ID: packageId })
    return null
  },
)

/** One-shot task options for a service on this server that asks for API access with a long random key it generated. The task carries only the key's digest. */
export function connectAppTask(packageId: T.PackageId, key: string) {
  const reference = {
    packageId,
    digest: createHash('sha256').update(key).digest('hex'),
  }
  return {
    input: {
      kind: 'partial' as const,
      set: reference,
      accept: [reference],
    },
    when: { condition: 'input-not-matches' as const, once: true },
  }
}
