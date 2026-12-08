// fullcalendar example: Time Zone Switcher
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Time Zone Switcher',
  summary:
    "A named timeZone redraws every event on that zone's clock without touching the events. The meeting below is defined once in UTC and shows as local time in Helsinki, London or Tokyo.",
  section: 'Date Formatting',
  tags: ['timeZone', 'named time zone', 'UTC', 'setOption', 'eventTimeFormat'],
  docs: [
    'pages/fullcalendar-io/docs/timeZone-md.md',
    'pages/fullcalendar-io/docs/date-library-md.md',
    'pages/fullcalendar-io/docs/date-parsing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
