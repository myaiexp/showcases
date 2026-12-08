// fullcalendar example: Date Format Options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Date Format Options',
  summary:
    "A date format config is an object of Intl-style flags plus FullCalendar's own week, meridiem, omitZeroMinute and omitCommas. Pick a recipe and see it applied to the title, the headers and the event times.",
  section: 'Date Formatting',
  tags: [
    'date formatting',
    'titleFormat',
    'dayHeaderFormat',
    'eventTimeFormat',
    'week',
    'meridiem',
    'omitZeroMinute',
    'omitCommas',
    'hour12',
  ],
  docs: [
    'pages/fullcalendar-io/docs/date-formatting-md.md',
    'pages/fullcalendar-io/docs/titleFormat-md.md',
    'pages/fullcalendar-io/docs/dayHeaderFormat-md.md',
    'pages/fullcalendar-io/docs/eventTimeFormat-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
