// fullcalendar example: Exclusive End Dates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Exclusive End Dates',
  summary:
    "An event's end is exclusive in every part of the API. An all-day event ending on Friday covers Monday through Thursday, and a timed event ending at midnight stops before the new day starts.",
  section: 'Event Model',
  tags: ['end', 'endStr', 'allDay', 'setEnd', 'exclusive'],
  docs: [
    'pages/fullcalendar-io/docs/event-parsing-md.md',
    'pages/fullcalendar-io/docs/event-object-md.md',
    'pages/fullcalendar-io/docs/Event-setEnd-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
