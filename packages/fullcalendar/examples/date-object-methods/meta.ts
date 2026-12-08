// fullcalendar example: Date Objects and Time Zones
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Date Objects and Time Zones',
  summary:
    'Dates in handlers are native Dates. In a local calendar read them with toString and getHours, in a UTC calendar with toUTCString and getUTCHours. Click a slot and compare both readings.',
  section: 'Date Formatting',
  tags: ['date object', 'dateClick', 'timeZone', 'toUTCString', 'getUTCHours', 'getHours'],
  docs: [
    'pages/fullcalendar-io/docs/date-object-md.md',
    'pages/fullcalendar-io/docs/timeZone-md.md',
    'pages/fullcalendar-io/docs/dateClick-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
