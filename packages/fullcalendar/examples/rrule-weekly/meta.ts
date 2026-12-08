// fullcalendar example: RRule: Every Other Week
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RRule: Every Other Week',
  summary:
    "The RRule plugin accepts an rrule object with lowercase strings instead of RRule constants. interval 2 and byweekday give a fortnightly pair of days, and until closes the series. A duration sets each occurrence's length.",
  section: 'Plugins',
  tags: ['rrule', 'rrulePlugin', 'freq', 'interval', 'byweekday', 'until', 'duration'],
  docs: [
    'pages/fullcalendar-io/docs/rrule-plugin-md.md',
    'pages/fullcalendar-io/docs/plugin-index-md.md',
    'pages/fullcalendar-io/docs/recurring-events-md.md',
    'repo/packages/rrule/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
