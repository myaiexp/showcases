// fullcalendar example: Now Indicator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Now Indicator',
  summary:
    "nowIndicator draws a line across today's column at the current time and a marker on the time axis. nowIndicatorSnap decides whether it jumps minute by minute or tracks the exact time.",
  section: 'Now Indicator',
  tags: ['nowIndicator', 'nowIndicatorSnap', 'scrollTime', 'timeGridWeek'],
  docs: [
    'pages/fullcalendar-io/docs/nowIndicator-md.md',
    'pages/fullcalendar-io/docs/nowIndicatorSnap-md.md',
    'pages/fullcalendar-io/docs/now-indicator-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
