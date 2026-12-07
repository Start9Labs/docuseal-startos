import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_3_4_1_1 } from './v3.4.1_1'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_3_4_1_1],
})
