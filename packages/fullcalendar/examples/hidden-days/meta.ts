// fullcalendar example: Hidden Days
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hidden Days',
  summary:
    'hiddenDays removes any weekdays by index, not only the weekend. A four-day work week hides Friday to Sunday, and a shop that is closed on Mondays and Tuesdays hides those.',
  section: 'Date Display',
  tags: ['hiddenDays', 'weekends', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/hiddenDays-md.md',
    'pages/fullcalendar-io/docs/weekends-md.md',
    'pages/fullcalendar-io/docs/date-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
