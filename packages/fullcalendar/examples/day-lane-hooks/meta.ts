// fullcalendar example: Day Lane Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Day Lane Hooks',
  summary:
    'dayLaneClass gets the date and past, today and future flags for each column of time slots. Past days are hatched, today is tinted and the weekend lanes dim.',
  section: 'TimeGrid View',
  tags: ['dayLaneClass', 'dayLaneInnerClass', 'isPast', 'isToday', 'isFuture', 'timeGridWeek'],
  docs: [
    'pages/fullcalendar-io/docs/day-lane-render-hooks-md.md',
    'pages/fullcalendar-io/docs/timegrid-view-md.md',
    'pages/fullcalendar-io/docs/classname-input-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
