// fullcalendar example: Add and Remove Event Sources
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add and Remove Event Sources',
  summary:
    'addEventSource fetches a new source at once and returns it; getEventSources lists them, getEventSourceById finds one, and EventSource::remove takes the source and all its events off. Each layer is a team calendar switched on and off.',
  section: 'Event Sources',
  tags: ['addEventSource', 'getEventSources', 'getEventSourceById', 'EventSource remove'],
  docs: [
    'pages/fullcalendar-io/docs/Calendar-addEventSource-md.md',
    'pages/fullcalendar-io/docs/Calendar-getEventSources-md.md',
    'pages/fullcalendar-io/docs/Calendar-getEventSourceById-md.md',
    'pages/fullcalendar-io/docs/EventSource-remove-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
