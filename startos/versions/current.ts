import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.4.4:0',
  releaseNotes: {
    en_US:
      'Updated DocuSeal to 3.4.4, fixing signing from the mobile app along with other bug fixes. Full notes: https://github.com/docusealco/docuseal/releases/tag/3.4.4',
    es_ES:
      'DocuSeal actualizado a 3.4.4, que corrige la firma desde la aplicación móvil junto con otras correcciones de errores. Notas completas: https://github.com/docusealco/docuseal/releases/tag/3.4.4',
    de_DE:
      'DocuSeal auf 3.4.4 aktualisiert: behebt das Signieren in der mobilen App sowie weitere Fehler. Vollständige Hinweise: https://github.com/docusealco/docuseal/releases/tag/3.4.4',
    pl_PL:
      'Zaktualizowano DocuSeal do wersji 3.4.4: naprawiono podpisywanie w aplikacji mobilnej oraz inne błędy. Pełne informacje: https://github.com/docusealco/docuseal/releases/tag/3.4.4',
    fr_FR:
      'DocuSeal mis à jour vers 3.4.4, qui corrige la signature depuis l’application mobile ainsi que d’autres bugs. Notes complètes : https://github.com/docusealco/docuseal/releases/tag/3.4.4',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
