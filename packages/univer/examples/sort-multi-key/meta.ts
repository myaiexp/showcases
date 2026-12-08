// univer example: Sort by several keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sort by several keys",
  summary: "FRange.sort() takes an array of keys: sort by Region ascending, then by Qty descending inside each region. A key can be a plain column number or a { column, ascending } object.",
  section: "Sort",
  tags: ['FRange.sort', 'ascending', 'multi-key'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/sort-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
