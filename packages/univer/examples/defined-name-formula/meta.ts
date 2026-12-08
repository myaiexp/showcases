// univer example: A name that holds a formula
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A name that holds a formula',
  summary: 'A name can carry a formula instead of a range: the name Double stands for 2*Sheet1!$A$1 and is used in cells as =Double. Renaming it with the builder updates the formulas.',
  section: 'Defined names',
  tags: ['newDefinedNameBuilder', 'setFormula', 'insertDefinedNameBuilder', 'toBuilder', 'updateDefinedNameBuilder', 'delete'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/defined-names-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/defined-name-md.md',
    'pages/docs-univer-ai/reference/facade/defined-name-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
