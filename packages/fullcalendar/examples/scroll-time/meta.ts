// fullcalendar example: Scroll Time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scroll Time',
  summary:
    'scrollTime sets where a full-day grid starts scrolled, so it opens at the working day, not at midnight. scrollTimeReset decides whether paging re-applies it or keeps your scroll position.',
  section: 'Date Display',
  tags: ['scrollTime', 'scrollTimeReset', 'scrollToTime', 'timeGridWeek'],
  docs: [
    'pages/fullcalendar-io/docs/scrollTime-md.md',
    'pages/fullcalendar-io/docs/scrollTimeReset-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
