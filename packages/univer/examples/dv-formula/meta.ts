// univer example: Custom formula rule
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom formula rule",
  summary: "requireFormulaSatisfied() accepts a cell only when its formula is true. Here COUNTIF makes the column unique; a duplicate turns invalid.",
  section: "Data validation",
  tags: ['requireFormulaSatisfied', 'setDataValidation', 'getDataValidation'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/data-validation-md.md',
    'pages/docs-univer-ai/reference/facade/data-validation-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
