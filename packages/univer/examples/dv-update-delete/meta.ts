// univer example: Update and delete a rule
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Update and delete a rule",
  summary: "A rule read back with getDataValidation() can be changed in place with setRanges, setCriteria and setOptions, and removed with delete(). The card moves it, retargets it, then deletes it.",
  section: "Data validation",
  tags: ['getDataValidation', 'setRanges', 'setCriteria', 'setOptions', 'delete'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/data-validation-md.md',
    'pages/docs-univer-ai/reference/facade/data-validation-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
