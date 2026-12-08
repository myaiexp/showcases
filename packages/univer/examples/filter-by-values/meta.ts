// univer example: Filter by values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Filter by values",
  summary: "setColumnFilterCriteria() with a filters list keeps only the rows whose cells equal one of the values; getFilteredOutRows() lists the hidden row indexes. The card cycles through the regions.",
  section: "Filter",
  tags: ['setColumnFilterCriteria', 'getColumnFilterCriteria', 'getFilteredOutRows', 'createFilter'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/filter-md.md',
    'pages/docs-univer-ai/reference/facade/filter-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
