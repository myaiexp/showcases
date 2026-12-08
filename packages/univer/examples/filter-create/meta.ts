// univer example: Create and remove a filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Create and remove a filter",
  summary: "createFilter() on a range adds the filter buttons to its header row; getFilter() reads it back and FFilter.remove() takes it away. The card toggles it on and off.",
  section: "Filter",
  tags: ['createFilter', 'getFilter', 'FFilter.remove', 'FFilter.getRange'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/filter-md.md',
    'pages/docs-univer-ai/reference/facade/filter-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
