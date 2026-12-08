// univer example: Number rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Number rules",
  summary: "requireNumberBetween, NotBetween, GreaterThan and EqualTo each validate a column; the optional isInteger flag restricts to whole numbers. Invalid entries get a marker.",
  section: "Data validation",
  tags: ['requireNumberBetween', 'requireNumberNotBetween', 'requireNumberGreaterThan', 'requireNumberEqualTo'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/data-validation-md.md',
    'pages/docs-univer-ai/reference/facade/data-validation-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
