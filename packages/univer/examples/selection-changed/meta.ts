// univer example: Follow the selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Follow the selection',
  summary: 'Event.SelectionChanged passes the new selections as ranges. A cell shows the selected address and the card moves the selection by itself with FRange.activate.',
  section: 'Commands and events',
  tags: ['Event.SelectionChanged', 'activate', 'selections'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
