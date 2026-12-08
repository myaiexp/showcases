// fullcalendar example: Day Cell Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Day Cell Hooks',
  summary:
    'dayCellClass and dayCellTopContent restyle each month cell and add a badge to its corner, here a busy-day count. dayRowClass marks the week rows and dayCellBottomClass the strip under the events.',
  section: 'Date Display',
  tags: [
    'dayCellClass',
    'dayCellTopContent',
    'dayCellInnerClass',
    'dayCellBottomClass',
    'dayRowClass',
    'isPast',
    'isOther',
  ],
  docs: [
    'pages/fullcalendar-io/docs/day-cell-render-hooks-md.md',
    'pages/fullcalendar-io/docs/day-row-render-hooks-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
