import { FileHelper, smtpShape, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  APP_URL: z.string().catch(''),
  smtp: smtpShape,
  /** SHA-256 of each connected service's API key, by package ID. */
  connectedApps: z.record(z.string(), z.string()).catch({}),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
