import { FileHelper, smtpShape, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  APP_URL: z.string().catch(''),
  smtp: smtpShape,
  /** SHA-256 of the API keys given to each service, by package ID: one, unless a change was interrupted. */
  connectedApps: z.record(z.string(), z.array(z.string())).catch({}),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
