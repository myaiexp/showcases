// fullcalendar example: iCalendar Recurrence and Exceptions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'iCalendar Recurrence and Exceptions',
  summary:
    'The plugin expands RRULE, EXDATE and RECURRENCE-ID inside the .ics for the visible range. A weekly lecture skips one date and moves another to a different hour, all described in the feed text.',
  section: 'Plugins',
  tags: ['icalendar', 'RRULE', 'EXDATE', 'RECURRENCE-ID', 'refetchEvents'],
  docs: [
    'pages/fullcalendar-io/docs/icalendar-md.md',
    'repo/packages/icalendar/README.md',
    'pages/fullcalendar-io/docs/Calendar-refetchEvents-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
