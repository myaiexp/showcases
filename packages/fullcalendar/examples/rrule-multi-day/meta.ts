// fullcalendar example: RRule: Multi-Day Occurrences
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RRule: Multi-Day Occurrences',
  summary:
    'An rrule with a date-only dtstart makes all-day events, and duration gives each occurrence a length in days. A three-day retreat repeats every ten days and wraps across week rows in the month grid.',
  section: 'Plugins',
  tags: ['rrule', 'duration', 'dtstart', 'allDay', 'interval'],
  docs: ['pages/fullcalendar-io/docs/rrule-plugin-md.md', 'pages/fullcalendar-io/docs/duration-object-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
