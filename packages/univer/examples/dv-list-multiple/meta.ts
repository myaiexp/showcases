// univer example: Multi-select list
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Multi-select list",
  summary: "requireValueInList(values, true) lets a cell hold several of the listed values at once; the cell stores them comma-separated.",
  section: "Data validation",
  tags: ['requireValueInList', 'setDataValidation', 'getValue'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/data-validation-md.md',
    'pages/docs-univer-ai/reference/facade/data-validation-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
