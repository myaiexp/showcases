// fullcalendar example: Pick Your Plugins
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pick Your Plugins',
  summary:
    "Views are plugins, and a view's toolbar button only works when its plugin is loaded. Switch the day grid, time grid, list and multi-month plugins on and off and the calendar is rebuilt with exactly that set.",
  section: 'Plugins',
  tags: ['plugins', 'dayGridPlugin', 'timeGridPlugin', 'listPlugin', 'multiMonthPlugin', 'headerToolbar'],
  docs: [
    'pages/fullcalendar-io/docs/plugin-index-md.md',
    'pages/fullcalendar-io/docs/month-view-md.md',
    'pages/fullcalendar-io/docs/timegrid-view-md.md',
    'pages/fullcalendar-io/docs/list-view-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
