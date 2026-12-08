// fullcalendar example: Nav Link Callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Nav Link Callbacks',
  summary:
    'navLinkDayClick and navLinkWeekClick take a view name or a function. A function replaces the navigation, so here a day click opens a log line and a week click jumps to a custom list view.',
  section: 'Nav Links & Week Numbers',
  tags: ['navLinkDayClick', 'navLinkWeekClick', 'navLinks', 'weekNumbers'],
  docs: [
    'pages/fullcalendar-io/docs/navLinkDayClick-md.md',
    'pages/fullcalendar-io/docs/navLinkWeekClick-md.md',
    'pages/fullcalendar-io/docs/navLinks-md.md',
    'pages/fullcalendar-io/docs/date-nav-links-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
