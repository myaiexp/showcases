// fullcalendar example: Limit Rows per Day
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Limit Rows per Day',
  summary:
    'dayMaxEventRows caps the stacked rows in a day cell, and counts the +more link as a row. An integer gives a fixed number of rows, while true limits events to the height of the cell. Compare it with dayMaxEvents, which does not count the link.',
  section: 'Event Popover',
  tags: ['dayMaxEventRows', 'dayMaxEvents', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/dayMaxEventRows-md.md',
    'pages/fullcalendar-io/docs/dayMaxEvents-md.md',
    'pages/fullcalendar-io/docs/event-popover-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
