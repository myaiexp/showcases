// univer example: Sort order of mixed values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sort order of mixed values",
  summary: "Ascending order groups values by kind: numbers, then text, then logical values, then errors, with blanks last in both directions. A column of mixed cells is sorted both ways, and SheetRangeSorted reports each sort.",
  section: "Sort",
  tags: ['FRange.sort', 'SheetRangeSorted', 'SheetBeforeRangeSort'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/sort-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
