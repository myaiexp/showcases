// fullcalendar example: Expand Rows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Expand Rows',
  summary:
    "expandRows stretches TimeGrid slots to fill the calendar's height when there are only a few of them. Without it the grid keeps its natural height and leaves empty space below.",
  section: 'Sizing',
  tags: ['expandRows', 'timeGridDay', 'slotMinTime', 'slotMaxTime'],
  docs: [
    'pages/fullcalendar-io/docs/expandRows-md.md',
    'pages/fullcalendar-io/docs/sizing-md.md',
    'pages/fullcalendar-io/docs/timegrid-view-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
