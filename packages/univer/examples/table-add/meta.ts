// univer example: Add a table
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Add a table",
  summary: "worksheet.addTable(name, range, id, { tableStyleId }) turns a range into a styled table with banded rows and header filter buttons. The card cycles through the built-in styles.",
  section: "Tables",
  tags: ['addTable', 'tableStyleId', 'getTableInfo', 'removeTable'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/table-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
