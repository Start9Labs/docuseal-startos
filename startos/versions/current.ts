import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.4.5:0',
  releaseNotes: {
    en_US:
      'Updated DocuSeal to 3.4.5, with more accurate automatic field detection, lower memory use when uploading documents, and bug fixes. Full notes: https://github.com/docusealco/docuseal/releases/tag/3.4.5',
    es_ES:
      'DocuSeal actualizado a 3.4.5, con una detección automática de campos más precisa, menor uso de memoria al subir documentos y correcciones de errores. Notas completas: https://github.com/docusealco/docuseal/releases/tag/3.4.5',
    de_DE:
      'DocuSeal auf 3.4.5 aktualisiert, mit genauerer automatischer Felderkennung, geringerem Speicherverbrauch beim Hochladen von Dokumenten und Fehlerbehebungen. Vollständige Hinweise: https://github.com/docusealco/docuseal/releases/tag/3.4.5',
    pl_PL:
      'Zaktualizowano DocuSeal do wersji 3.4.5: dokładniejsze automatyczne wykrywanie pól, mniejsze zużycie pamięci podczas przesyłania dokumentów i poprawki błędów. Pełne informacje: https://github.com/docusealco/docuseal/releases/tag/3.4.5',
    fr_FR:
      'DocuSeal mis à jour vers 3.4.5, avec une détection automatique des champs plus précise, une consommation de mémoire réduite lors de l’envoi de documents et des corrections de bugs. Notes complètes : https://github.com/docusealco/docuseal/releases/tag/3.4.5',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
