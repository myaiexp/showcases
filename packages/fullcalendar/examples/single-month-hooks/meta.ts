// fullcalendar example: Single Month Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Single Month Hooks',
  summary:
    'singleMonthClass styles each mini-month and singleMonthHeaderInnerClass its heading. The info says whether a month is the first or last shown, how many columns there are, and whether its header is stuck.',
  section: 'Multi-Month',
  tags: [
    'singleMonthClass',
    'singleMonthHeaderClass',
    'singleMonthHeaderInnerClass',
    'singleMonthDidMount',
    'multiMonthColumns',
    'isFirst',
    'isLast',
    'isSticky',
  ],
  docs: [
    'pages/fullcalendar-io/docs/single-month-render-hooks-md.md',
    'pages/fullcalendar-io/docs/single-month-header-render-hooks-md.md',
    'pages/fullcalendar-io/docs/classname-input-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
