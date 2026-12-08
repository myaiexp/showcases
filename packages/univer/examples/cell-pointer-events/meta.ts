// univer example: Cell click and hover events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cell click and hover events',
  summary: 'Event.CellHover and Event.CellClicked report the cell under the pointer. The cell is highlighted with FRange.highlight and the card walks the highlight across the grid on its own.',
  section: 'Commands and events',
  tags: ['Event.CellHover', 'Event.CellClicked', 'highlight'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
