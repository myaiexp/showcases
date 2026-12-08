// fullcalendar example: Day Count and Hidden Days
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Day Count and Hidden Days',
  summary:
    'A duration of four days counts the weekend as days and shrinks when weekends are hidden, while dayCount 4 always shows four visible days. Toggle weekends to compare the two views.',
  section: 'Custom Views',
  tags: ['dayCount', 'duration', 'weekends', 'hiddenDays', 'views'],
  docs: [
    'pages/fullcalendar-io/docs/dayCount-md.md',
    'pages/fullcalendar-io/docs/duration-md.md',
    'pages/fullcalendar-io/docs/custom-view-with-settings-md.md',
    'pages/fullcalendar-io/docs/weekends-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
