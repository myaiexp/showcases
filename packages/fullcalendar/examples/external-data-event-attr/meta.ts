// fullcalendar example: External Items with data-event
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'External Items with data-event',
  summary:
    "Besides an eventData option, a Draggable reads event data from each element's data-event attribute, which holds JSON. Chips carrying their own title, duration and colour in the markup become events when dropped on the week.",
  section: 'External Dragging',
  tags: ['Draggable', 'data-event', 'itemSelector', 'eventReceive', 'drop'],
  docs: [
    'pages/fullcalendar-io/docs/external-dragging-md.md',
    'pages/fullcalendar-io/docs/drop-md.md',
    'pages/fullcalendar-io/docs/eventReceive-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
