// fullcalendar example: Time Zone With Temporal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Time Zone With Temporal',
  summary:
    'A Date from the API only reads as local or UTC. To get the wall time in a named calendar time zone, convert it with Temporal from the temporal-polyfill package, imported without installing it globally.',
  section: 'Date Formatting',
  tags: ['timeZone', 'Temporal', 'temporal-polyfill', 'dateClick', 'ZonedDateTime'],
  docs: [
    'pages/fullcalendar-io/docs/timeZone-md.md',
    'pages/fullcalendar-io/docs/temporal-polyfill-md.md',
    'pages/fullcalendar-io/docs/date-object-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
