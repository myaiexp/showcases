// univer example: Move, resize and rename a table
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Move, resize and rename a table",
  summary: "setTableRange() moves or resizes a table, setTableName() renames it, and getTableByCell() finds the table under a cell. The card grows the table by two rows and renames it.",
  section: "Tables",
  tags: ['setTableRange', 'setTableName', 'getTableByCell', 'getTableList'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/table-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
