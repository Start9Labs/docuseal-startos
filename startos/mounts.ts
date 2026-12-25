import { sdk } from './sdk'

export const mounts = sdk.Mounts.of().mountVolume({
  volume: sdk.volumes.docuseal,
  subpath: null,
  mountpoint: '/data/docuseal',
  readonly: false,
})
