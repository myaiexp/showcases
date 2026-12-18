// fullcalendar example: Drag In Tasks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag In Tasks',
  summary:
    'A backlog beside a week in the Pulse theme: each task chip is an external Draggable with its own event data (title, duration, colour), so dropping it on the calendar creates an event of the right length. eventReceive takes the chip off the list.',
  section: 'Highlights',
  tags: ['Draggable', 'itemSelector', 'eventData', 'duration', 'eventReceive', 'drop', 'Calendar::addEvent'],
  docs: [
    'pages/fullcalendar-io/docs/external-dragging-md.md',
    'pages/fullcalendar-io/docs/eventReceive-md.md',
    'pages/fullcalendar-io/docs/drop-md.md',
    'pages/fullcalendar-io/docs/Calendar-addEvent-md.md',
    'pages/fullcalendar-io/docs/timegrid-view-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
