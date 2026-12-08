// univer example: Move sheets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Move sheets',
  summary: 'FWorkbook.moveSheet puts a sheet at a new index. The tab strip reorders and Event.SheetMoved reports the move.',
  section: 'Workbooks and sheets',
  tags: ['moveSheet', 'Event.SheetMoved'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/sheets-api-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
