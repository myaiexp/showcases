// fullcalendar example: Show Non-Current Dates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Show Non-Current Dates',
  summary:
    'Month grids pad the first and last week with days from the neighbouring months. showNonCurrentDates false leaves those cells empty and unclickable.',
  section: 'Month View',
  tags: ['showNonCurrentDates', 'dayGridMonth', 'next'],
  docs: ['pages/fullcalendar-io/docs/month-view-md.md', 'pages/fullcalendar-io/docs/showNonCurrentDates-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
