// univer example: Cancel a command before it runs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cancel a command before it runs',
  summary: 'Writes to column A go through; writes to column B are cancelled by an Event.BeforeCommandExecute listener before they execute. Type in B2 in the full view to see it hold.',
  section: 'Commands and events',
  tags: ['Event.BeforeCommandExecute', 'event.cancel', 'executeCommand', 'addEvent'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
