// fullcalendar example: Day Header Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Day Header Hooks',
  summary:
    'dayHeaderContent builds each column heading from DOM nodes, here a weekday, a date and the number of events that day, while dayHeaderClass, dayHeaderRowClass and dayHeaderDividerClass restyle the cell, the row and the line under it.',
  section: 'Date Display',
  tags: [
    'dayHeaderContent',
    'dayHeaderClass',
    'dayHeaderInnerClass',
    'dayHeaderAlign',
    'dayHeaderRowClass',
    'dayHeaderDividerClass',
    'isToday',
  ],
  docs: [
    'pages/fullcalendar-io/docs/day-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/day-header-row-render-hooks-md.md',
    'pages/fullcalendar-io/docs/day-header-divider-render-hooks-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
