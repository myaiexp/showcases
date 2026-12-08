// fullcalendar example: Refetch One Source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Refetch One Source',
  summary:
    "EventSource::refetch re-runs a single source's fetch, while Calendar::refetchEvents re-runs them all. A live-ish feed that returns a new reading each time updates in place, without disturbing a second, static source.",
  section: 'Event Sources',
  tags: ['refetch', 'refetchEvents', 'EventSource refetch', 'getEventSourceById'],
  docs: [
    'pages/fullcalendar-io/docs/EventSource-refetch-md.md',
    'pages/fullcalendar-io/docs/Calendar-refetchEvents-md.md',
    'pages/fullcalendar-io/docs/Calendar-getEventSourceById-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
