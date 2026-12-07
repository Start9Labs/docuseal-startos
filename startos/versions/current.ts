import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.4.2:0',
  releaseNotes: {
    en_US:
      'Updated DocuSeal to 3.4.2. Page titles of completed documents are now hidden two months after completion, AI field detection labels are more accurate, and assorted bugs are fixed. Full notes: https://github.com/docusealco/docuseal/releases/tag/3.4.2',
    es_ES:
      'DocuSeal actualizado a 3.4.2. Los títulos de página de los documentos completados ahora se ocultan dos meses después de completarse, las etiquetas de detección de campos con IA son más precisas y se corrigen varios errores. Notas completas: https://github.com/docusealco/docuseal/releases/tag/3.4.2',
    de_DE:
      'DocuSeal auf 3.4.2 aktualisiert. Seitentitel abgeschlossener Dokumente werden jetzt zwei Monate nach Abschluss ausgeblendet, die Beschriftungen der KI-Felderkennung sind genauer, und verschiedene Fehler wurden behoben. Vollständige Hinweise: https://github.com/docusealco/docuseal/releases/tag/3.4.2',
    pl_PL:
      'Zaktualizowano DocuSeal do wersji 3.4.2. Tytuły stron ukończonych dokumentów są teraz ukrywane dwa miesiące po ukończeniu, etykiety wykrywania pól przez AI są dokładniejsze, a różne błędy zostały naprawione. Pełne informacje: https://github.com/docusealco/docuseal/releases/tag/3.4.2',
    fr_FR:
      'DocuSeal mis à jour vers 3.4.2. Les titres de page des documents terminés sont désormais masqués deux mois après leur achèvement, les libellés de détection de champs par IA sont plus précis et divers bogues sont corrigés. Notes complètes : https://github.com/docusealco/docuseal/releases/tag/3.4.2',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
