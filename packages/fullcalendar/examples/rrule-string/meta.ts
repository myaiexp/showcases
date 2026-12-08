// fullcalendar example: RRule: iCalendar Text Rule
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RRule: iCalendar Text Rule',
  summary:
    'rrule can also be one string in iCalendar form, DTSTART and RRULE lines separated by a newline. A time part in DTSTART means timed events; leave it off and they are all-day.',
  section: 'Plugins',
  tags: ['rrule', 'DTSTART', 'RRULE', 'duration'],
  docs: ['pages/fullcalendar-io/docs/rrule-plugin-md.md', 'repo/packages/rrule/README.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
