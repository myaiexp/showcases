// fullcalendar example: Event Short Height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Short Height',
  summary:
    'Events shorter than eventShortHeight get the short style, with time and title on one line. Raising the threshold turns taller events short too.',
  section: 'TimeGrid View',
  tags: ['eventShortHeight', 'timeGridDay', 'slotDuration'],
  docs: [
    'pages/fullcalendar-io/docs/eventShortHeight-md.md',
    'pages/fullcalendar-io/docs/eventMinHeight-md.md',
    'pages/fullcalendar-io/docs/timegrid-view-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
