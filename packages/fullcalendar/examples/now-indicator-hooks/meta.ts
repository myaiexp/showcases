// fullcalendar example: Now Indicator Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Now Indicator Hooks',
  summary:
    'The now indicator has three parts with render hooks: the arrow in the time axis, the line across the day and the dot beside it. This one swaps the arrow for a time chip and colours the line and dot.',
  section: 'Now Indicator',
  tags: [
    'nowIndicatorHeaderContent',
    'nowIndicatorHeaderClass',
    'nowIndicatorLineClass',
    'nowIndicatorLineContent',
    'nowIndicatorDotClass',
  ],
  docs: [
    'pages/fullcalendar-io/docs/now-indicator-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/now-indicator-line-render-hooks-md.md',
    'pages/fullcalendar-io/docs/now-indicator-dot-render-hooks-md.md',
    'pages/fullcalendar-io/docs/now-indicator-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
