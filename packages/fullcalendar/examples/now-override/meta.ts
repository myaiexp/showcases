// fullcalendar example: Overriding Now
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Overriding Now',
  summary:
    "The now option replaces the calendar's idea of the current time, which moves the highlighted today and the now indicator. This example runs a fast fake clock through a working day.",
  section: 'Now Indicator',
  tags: ['now', 'nowIndicator', 'setOption', 'function'],
  docs: [
    'pages/fullcalendar-io/docs/now-md.md',
    'pages/fullcalendar-io/docs/nowIndicator-md.md',
    'pages/fullcalendar-io/docs/now-indicator-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
