// univer example: Sort the whole worksheet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sort the whole worksheet",
  summary: "FWorksheet.sort(colIndex, asc) sorts every row of the sheet by one column, header row included, unlike a range sort.",
  section: "Sort",
  tags: ['FWorksheet.sort'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/sort-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
