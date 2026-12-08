// fullcalendar example: Transform Event Data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Transform Event Data',
  summary:
    "eventDataTransform turns your own record shape into a FullCalendar event, one at a time, and can return false to drop a record. Here a booking system's rows with minutes and a status become ordinary events.",
  section: 'Event Model',
  tags: ['eventDataTransform', 'events', 'extendedProps'],
  docs: ['pages/fullcalendar-io/docs/eventDataTransform-md.md', 'pages/fullcalendar-io/docs/event-parsing-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
