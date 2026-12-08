// univer example: Clear column criteria
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Clear column criteria",
  summary: "removeColumnFilterCriteria(column) clears one column's criteria and removeFilterCriteria() clears all of them, keeping the filter itself. The card sets two criteria and clears them in turn.",
  section: "Filter",
  tags: ['removeColumnFilterCriteria', 'removeFilterCriteria', 'setColumnFilterCriteria'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/filter-md.md',
    'pages/docs-univer-ai/reference/facade/filter-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
