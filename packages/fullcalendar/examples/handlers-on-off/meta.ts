// fullcalendar example: Attach and Detach Handlers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Attach and Detach Handlers',
  summary:
    'Handlers can be options or attached later with calendar.on(name, fn) and removed with calendar.off(name, fn) using the same function. Here a dateClick handler that adds an event is switched on and off.',
  section: 'Getting Started',
  tags: ['Calendar::on', 'Calendar::off', 'handlers', 'dateClick', 'eventAdd', 'Calendar::addEvent'],
  docs: [
    'pages/fullcalendar-io/docs/handlers-md.md',
    'pages/fullcalendar-io/docs/dateClick-md.md',
    'pages/fullcalendar-io/docs/eventAdd-md.md',
    'pages/fullcalendar-io/docs/Calendar-addEvent-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
