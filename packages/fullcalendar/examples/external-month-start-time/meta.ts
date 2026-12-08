// fullcalendar example: External Items on a Month Grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'External Items on a Month Grid',
  summary:
    'Dropping on a month cell is an all-day drop, so a dragged item has no hour. The startTime in eventData gives it one, and duration gives it a length, making a timed event from a day-only target.',
  section: 'External Dragging',
  tags: ['Draggable', 'eventData', 'startTime', 'duration', 'drop'],
  docs: ['pages/fullcalendar-io/docs/external-dragging-md.md', 'pages/fullcalendar-io/docs/eventReceive-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
