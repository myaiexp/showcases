// univer example: List from a range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "List from a range",
  summary: "requireValueInRange() takes its allowed values from the cells of another range, so editing that range changes the dropdown. The card rewrites one of the source cells.",
  section: "Data validation",
  tags: ['requireValueInRange', 'setDataValidation', 'getRange'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/data-validation-md.md',
    'pages/docs-univer-ai/reference/facade/data-validation-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
