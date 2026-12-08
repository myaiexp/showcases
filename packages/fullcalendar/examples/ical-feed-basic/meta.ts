// fullcalendar example: iCalendar Feed from a Blob
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'iCalendar Feed from a Blob',
  summary:
    'The iCalendar plugin reads an .ics feed with ical.js when the event source says format ics. The feed here is an .ics string turned into a blob URL in the example, with timed, all-day and multi-day events.',
  section: 'Plugins',
  tags: ['icalendar', 'format ics', 'ical.js', 'url', 'events'],
  docs: [
    'pages/fullcalendar-io/docs/icalendar-md.md',
    'pages/fullcalendar-io/docs/plugin-index-md.md',
    'repo/packages/icalendar/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
