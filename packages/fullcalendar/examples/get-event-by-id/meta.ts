// fullcalendar example: Find an Event by ID
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Find an Event by ID',
  summary:
    "getEventById returns the Event Object for an id, or null. Picking an id jumps to that event's date and highlights it with setProp.",
  section: 'Event Model',
  tags: ['getEventById', 'gotoDate', 'setProp', 'color'],
  docs: [
    'pages/fullcalendar-io/docs/Calendar-getEventById-md.md',
    'pages/fullcalendar-io/docs/Event-setProp-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
