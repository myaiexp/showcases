// fullcalendar example: External Toolbar
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'External Toolbar',
  summary:
    'The calendar methods prev, next, today and changeView, plus view.title and datesSet, are all a custom toolbar needs. This one lives outside the calendar, as CalendarController does in the framework builds.',
  section: 'Toolbar',
  tags: ['CalendarController', 'prev', 'next', 'today', 'changeView', 'view', 'datesSet', 'headerToolbar'],
  docs: [
    'pages/fullcalendar-io/docs/CalendarController-md.md',
    'pages/fullcalendar-io/docs/Calendar-prev-md.md',
    'pages/fullcalendar-io/docs/Calendar-next-md.md',
    'pages/fullcalendar-io/docs/Calendar-today-md.md',
    'pages/fullcalendar-io/docs/Calendar-changeView-md.md',
    'pages/fullcalendar-io/docs/Calendar-view-md.md',
    'pages/fullcalendar-io/docs/datesSet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
