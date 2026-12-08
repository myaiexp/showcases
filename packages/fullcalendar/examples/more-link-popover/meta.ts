// fullcalendar example: +More Link and Popover
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: '+More Link and Popover',
  summary:
    'dayMaxEvents caps how many events a day cell shows, and the rest collapse behind a +N more link whose click opens a popover with the whole day. Today has seven events in a small cell; the number you allow decides the link.',
  section: 'Event Popover',
  tags: ['dayMaxEvents', 'moreLinkClick', 'popover', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/event-popover-md.md',
    'pages/fullcalendar-io/docs/dayMaxEvents-md.md',
    'pages/fullcalendar-io/docs/moreLinkClick-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
