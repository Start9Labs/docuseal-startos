import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.4.1:0',
  releaseNotes: {
    en_US:
      'Updated DocuSeal to 3.4.1. Document content can now be searched with Ctrl+F, and the release includes bug fixes. Full release notes: https://github.com/docusealco/docuseal/releases/tag/3.4.1',
    es_ES:
      'Actualiza DocuSeal a 3.4.1. Ahora se puede buscar en el contenido de los documentos con Ctrl+F, y la versión incluye correcciones de errores. Notas completas: https://github.com/docusealco/docuseal/releases/tag/3.4.1',
    de_DE:
      'Aktualisiert DocuSeal auf 3.4.1. Dokumentinhalte lassen sich jetzt mit Strg+F durchsuchen, außerdem enthält das Release Fehlerbehebungen. Vollständige Versionshinweise: https://github.com/docusealco/docuseal/releases/tag/3.4.1',
    pl_PL:
      'Aktualizuje DocuSeal do 3.4.1. Treść dokumentów można teraz przeszukiwać skrótem Ctrl+F, a wydanie zawiera poprawki błędów. Pełne informacje: https://github.com/docusealco/docuseal/releases/tag/3.4.1',
    fr_FR:
      'Met à jour DocuSeal vers 3.4.1. Le contenu des documents peut désormais être recherché avec Ctrl+F, et cette version apporte des corrections de bugs. Notes complètes : https://github.com/docusealco/docuseal/releases/tag/3.4.1',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
