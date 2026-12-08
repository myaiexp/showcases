// fullcalendar example: TimeGrid Header Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'TimeGrid Header Hooks',
  summary:
    'The week-number corner, the all-day label and the divider under the all-day row each have render hooks. Here the corner shows "Wk 50", the all-day cell gets a banner icon and the divider turns into a thick amber rule.',
  section: 'TimeGrid View',
  tags: [
    'weekNumberHeaderContent',
    'weekNumberHeaderClass',
    'allDayHeaderContent',
    'allDayHeaderInnerClass',
    'allDayDividerClass',
    'weekNumbers',
  ],
  docs: [
    'pages/fullcalendar-io/docs/week-number-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/all-day-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/all-day-divider-render-hooks-md.md',
    'pages/fullcalendar-io/docs/timegrid-view-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
