// univer example: Project tracker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Project tracker',
  summary:
    'A task list built from two plugins: data validation makes Status a dropdown, Done a checkbox and Progress a checked fraction, and conditional formatting adds progress bars, bold green Done labels and a formula rule that reddens open work past its due date.',
  section: 'Highlights',
  tags: ['setNumfmtLocal', 'newDataValidation', 'requireValueInList', 'requireCheckbox', 'requireNumberBetween', 'setDataBar', 'whenFormulaSatisfied', 'whenTextEqualTo'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/data-validation-md.md',
    'pages/docs-univer-ai/reference/facade/data-validation-builder-md.md',
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/conditional-formatting-builder-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/numfmt-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
