// fullcalendar example: Calendar Format Methods
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Calendar Format Methods',
  summary:
    "calendar.formatDate, formatIso and formatRange apply the calendar's own locale and time zone. After every navigation the readout formats the visible range three ways.",
  section: 'Date Formatting',
  tags: [
    'Calendar::formatDate',
    'Calendar::formatIso',
    'Calendar::formatRange',
    'datesSet',
    'isEndExclusive',
    'locale',
    'timeZone',
  ],
  docs: [
    'pages/fullcalendar-io/docs/Calendar-formatDate-md.md',
    'pages/fullcalendar-io/docs/Calendar-formatIso-md.md',
    'pages/fullcalendar-io/docs/Calendar-formatRange-md.md',
    'pages/fullcalendar-io/docs/datesSet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
