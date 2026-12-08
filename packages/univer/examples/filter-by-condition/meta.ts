// univer example: Filter by condition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Filter by condition",
  summary: "A column's criteria can be a custom condition instead of a value list: customFilters with an operator such as greaterThan, one or two of them joined by AND. The card slides the threshold.",
  section: "Filter",
  tags: ['setColumnFilterCriteria', 'customFilters', 'getFilteredOutRows', 'CustomFilterOperator'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/filter-md.md',
    'pages/docs-univer-ai/reference/facade/filter-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
