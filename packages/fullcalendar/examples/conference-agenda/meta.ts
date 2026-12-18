// fullcalendar example: Conference Agenda
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Conference Agenda',
  summary:
    'Three conference days as a list in the Pulse theme. eventContent builds each row from DOM nodes (talk title, speaker, a room chip coloured by track), and listDayFormat and listDayAltFormat name each day.',
  section: 'Highlights',
  tags: [
    'listDay',
    'list view',
    'eventContent',
    'domNodes',
    'extendedProps',
    'listDayFormat',
    'listDayAltFormat',
    'views',
    'duration',
    'buttons',
  ],
  docs: [
    'pages/fullcalendar-io/docs/list-view-md.md',
    'pages/fullcalendar-io/docs/listDayFormat-md.md',
    'pages/fullcalendar-io/docs/listDayAltFormat-md.md',
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/content-injection-md.md',
    'pages/fullcalendar-io/docs/vanilla-js-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
    'pages/fullcalendar-io/docs/custom-view-with-settings-md.md',
    'pages/fullcalendar-io/docs/buttons-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
