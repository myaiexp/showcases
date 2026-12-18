// fullcalendar example: Habit Heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Habit Heatmap',
  summary:
    'A month as a habit tracker: dayCellClass shades each day by how many minutes were practised, and dayCellTopContent puts the minutes next to the day number. No events at all, only day-cell render hooks reading a data map.',
  section: 'Highlights',
  tags: ['dayCellClass', 'dayCellTopContent', 'day-cell render hooks', 'domNodes', 'fixedWeekCount', 'dayGridMonth'],
  docs: [
    'pages/fullcalendar-io/docs/day-cell-render-hooks-md.md',
    'pages/fullcalendar-io/docs/classname-input-md.md',
    'pages/fullcalendar-io/docs/content-injection-md.md',
    'pages/fullcalendar-io/docs/fixedWeekCount-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
