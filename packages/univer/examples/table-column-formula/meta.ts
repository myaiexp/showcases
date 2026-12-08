// univer example: Calculated column
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Calculated column",
  summary: "setTableColumnFormula(tableId, columnId, formula) fills a whole table column with a formula written for its first data row; new values in the other columns recalculate it.",
  section: "Tables",
  tags: ['setTableColumnFormula', 'getSubTableInfos', 'addTable'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/table-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
