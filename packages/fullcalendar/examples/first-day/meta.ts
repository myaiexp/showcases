// fullcalendar example: First Day of the Week
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'First Day of the Week',
  summary:
    'firstDay chooses which weekday starts each row, from Sunday 0 to Saturday 6. The default comes from the locale, and ISO week numbers force Monday.',
  section: 'Locale',
  tags: ['firstDay', 'weekNumberCalculation', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/firstDay-md.md',
    'pages/fullcalendar-io/docs/locale-md.md',
    'pages/fullcalendar-io/docs/weekNumberCalculation-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
