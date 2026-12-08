// fullcalendar example: Initial View
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Initial View',
  summary:
    'initialView picks the view a calendar opens with, here a list, and only views whose plugins are loaded can be named. After that the toolbar and changeView move between views.',
  section: 'View API',
  tags: ['initialView', 'plugins', 'dayGridMonth', 'timeGridWeek', 'listWeek', 'multiMonthYear'],
  docs: [
    'pages/fullcalendar-io/docs/initialView-md.md',
    'pages/fullcalendar-io/docs/view-api-md.md',
    'pages/fullcalendar-io/docs/plugin-index-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
