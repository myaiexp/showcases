// fullcalendar example: One Meeting, Four Time Zones
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One Meeting, Four Time Zones',
  summary:
    'A distributed team’s day in a named time zone. The events are stored in UTC (ISO strings ending in Z); switching timeZone between Helsinki, New York, Tokyo and UTC slides every event to its local time without touching the data.',
  section: 'Highlights',
  tags: [
    'timeZone',
    'named time zones',
    'UTC',
    'Calendar::setOption',
    'Calendar::formatDate',
    'timeGridDay',
    'slotDuration',
    'nowIndicator',
  ],
  docs: [
    'pages/fullcalendar-io/docs/timeZone-md.md',
    'pages/fullcalendar-io/docs/date-parsing-md.md',
    'pages/fullcalendar-io/docs/dynamic-options-md.md',
    'pages/fullcalendar-io/docs/nowIndicator-md.md',
    'pages/fullcalendar-io/docs/slotDuration-md.md',
    'pages/fullcalendar-io/docs/Calendar-formatDate-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
