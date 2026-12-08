// univer example: Hide and show sheets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hide and show sheets',
  summary: 'FWorksheet.hideSheet removes a tab from the strip, showSheet brings it back and isSheetHidden reads the state.',
  section: 'Workbooks and sheets',
  tags: ['hideSheet', 'showSheet', 'isSheetHidden', 'Event.SheetHideChanged'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/sheets-api-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
