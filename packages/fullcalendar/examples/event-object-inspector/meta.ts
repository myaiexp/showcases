// fullcalendar example: Event Object Inspector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Object Inspector',
  summary:
    'The Event Object is read-only: id, start and startStr, end and endStr, allDay, title, extendedProps and source. Pick an event to read its properties off the object FullCalendar gives back.',
  section: 'Event Model',
  tags: ['Event Object', 'getEvents', 'startStr', 'endStr', 'extendedProps', 'source', 'eventClick'],
  docs: ['pages/fullcalendar-io/docs/event-object-md.md', 'pages/fullcalendar-io/docs/Calendar-getEvents-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
