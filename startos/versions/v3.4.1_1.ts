import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'
import { lstat, readFile, rm } from 'fs/promises'
import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'

export const v_3_4_1_1 = VersionInfo.of({
  version: '3.4.1:1',
  releaseNotes: {
    en_US:
      'StartOS settings for DocuSeal are now stored separately from DocuSeal data and included in backups alongside it.',
    es_ES:
      'Los ajustes de StartOS para DocuSeal ahora se guardan por separado de los datos de DocuSeal y se incluyen junto a ellos en las copias de seguridad.',
    de_DE:
      'Die StartOS-Einstellungen für DocuSeal werden jetzt getrennt von den DocuSeal-Daten gespeichert und zusammen mit ihnen gesichert.',
    pl_PL:
      'Ustawienia StartOS dla DocuSeal są teraz przechowywane oddzielnie od danych DocuSeal i uwzględniane razem z nimi w kopiach zapasowych.',
    fr_FR:
      'Les réglages StartOS de DocuSeal sont désormais stockés séparément des données de DocuSeal et inclus avec elles dans les sauvegardes.',
  },
  migrations: {
    up: async ({ effects }) => {
      const legacy = sdk.volumes.docuseal.subpath('store.json')
      const stat = await lstat(legacy).catch((error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return null
        throw error
      })
      const carried = stat?.isFile()
        ? await readFile(legacy, 'utf-8').then((raw) => {
            try {
              return JSON.parse(raw)
            } catch {
              return null
            }
          })
        : null
      if (carried?.constructor === Object)
        await storeJson.merge(effects, carried)
      if (stat) await rm(legacy, { recursive: true })
    },
    down: IMPOSSIBLE,
  },
})
