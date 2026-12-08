// fullcalendar example: Get and Set Options Live
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Get and Set Options Live',
  summary:
    'calendar.setOption() changes an option on a rendered calendar and getOption() reads it back: weekends, the first day of the week, week numbers and event colour change in place without a rebuild.',
  section: 'Getting Started',
  tags: ['Calendar::setOption', 'Calendar::getOption', 'weekends', 'firstDay', 'weekNumbers', 'eventColor'],
  docs: [
    'pages/fullcalendar-io/docs/dynamic-options-md.md',
    'pages/fullcalendar-io/docs/weekends-md.md',
    'pages/fullcalendar-io/docs/firstDay-md.md',
    'pages/fullcalendar-io/docs/weekNumbers-md.md',
    'pages/fullcalendar-io/docs/eventColor-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
