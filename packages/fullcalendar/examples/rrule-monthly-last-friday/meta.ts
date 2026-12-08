// fullcalendar example: RRule: Last Friday of the Month
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RRule: Last Friday of the Month',
  summary:
    'Anything the rrule library understands works, such as bysetpos. freq monthly with byweekday fr and bysetpos -1 gives the last Friday of every month, which the built-in recurrence cannot express.',
  section: 'Plugins',
  tags: ['rrule', 'bysetpos', 'byweekday', 'monthly', 'count'],
  docs: ['pages/fullcalendar-io/docs/rrule-plugin-md.md', 'pages/fullcalendar-io/docs/recurring-events-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
