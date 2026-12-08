// univer example: Sheet lifecycle events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sheet lifecycle events',
  summary: 'Listeners on SheetCreated, SheetNameChanged and SheetDeleted narrate sheet changes; a BeforeSheetDelete listener can veto the delete.',
  section: 'Workbooks and sheets',
  tags: ['Event.SheetCreated', 'Event.SheetNameChanged', 'Event.SheetDeleted', 'Event.BeforeSheetDelete', 'setName'],
  docs: [
    'pages/docs-univer-ai/reference/facade/events-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/sheets-api-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
