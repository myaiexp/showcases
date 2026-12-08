// univer example: Table column filters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Table column filters",
  summary: "setTableFilter(tableId, column, filter) filters a table column by a condition such as Number greater than; resetFilter() clears it. The card moves the threshold and resets.",
  section: "Tables",
  tags: ['setTableFilter', 'resetFilter', 'TableColumnFilterTypeEnum', 'TableConditionTypeEnum', 'TableNumberCompareTypeEnum'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/table-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
