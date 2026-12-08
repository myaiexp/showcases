// fullcalendar example: Event Time Text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Time Text',
  summary:
    'eventTimeFormat decides how the time on an event reads, displayEventTime shows or hides it, and displayEventEnd adds the end time. One setting applies to every view unless a view-specific one overrides it.',
  section: 'Event Display',
  tags: ['eventTimeFormat', 'displayEventTime', 'displayEventEnd', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventTimeFormat-md.md',
    'pages/fullcalendar-io/docs/displayEventTime-md.md',
    'pages/fullcalendar-io/docs/displayEventEnd-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
