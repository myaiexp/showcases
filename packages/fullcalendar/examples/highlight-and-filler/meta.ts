// fullcalendar example: Highlight and Filler Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight and Filler Hooks',
  summary:
    'highlightClass restyles the shading that appears while a range is selected, and fillerClass the spacer that keeps the all-day row aligned with the scrollbar. Select a few days to see the new highlight.',
  section: 'View API',
  tags: ['highlightClass', 'fillerClass', 'select', 'selectable', 'Calendar::select'],
  docs: [
    'pages/fullcalendar-io/docs/highlight-render-hooks-md.md',
    'pages/fullcalendar-io/docs/filler-render-hooks-md.md',
    'pages/fullcalendar-io/docs/Calendar-select-md.md',
    'pages/fullcalendar-io/docs/selectable-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
