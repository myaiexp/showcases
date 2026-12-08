// univer example: Undo and redo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Undo and redo',
  summary: 'The card writes a value, undoes it and redoes it in a loop with univerAPI.undo and univerAPI.redo. The full view has buttons for the same calls.',
  section: 'Commands and events',
  tags: ['undo', 'redo', 'Event.Undo', 'Event.Redo'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
