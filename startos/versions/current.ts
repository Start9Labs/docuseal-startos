import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.4.3:0',
  releaseNotes: {
    en_US:
      'Updated DocuSeal to 3.4.3, with bug fixes, performance improvements and security hardening. Full notes: https://github.com/docusealco/docuseal/releases/tag/3.4.3',
    es_ES:
      'DocuSeal actualizado a 3.4.3, con correcciones de errores, mejoras de rendimiento y refuerzo de seguridad. Notas completas: https://github.com/docusealco/docuseal/releases/tag/3.4.3',
    de_DE:
      'DocuSeal auf 3.4.3 aktualisiert, mit Fehlerbehebungen, Leistungsverbesserungen und Sicherheitshärtung. Vollständige Hinweise: https://github.com/docusealco/docuseal/releases/tag/3.4.3',
    pl_PL:
      'Zaktualizowano DocuSeal do wersji 3.4.3: poprawki błędów, usprawnienia wydajności i wzmocnienie bezpieczeństwa. Pełne informacje: https://github.com/docusealco/docuseal/releases/tag/3.4.3',
    fr_FR:
      'DocuSeal mis à jour vers 3.4.3, avec des corrections de bugs, des améliorations de performances et un renforcement de la sécurité. Notes complètes : https://github.com/docusealco/docuseal/releases/tag/3.4.3',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
