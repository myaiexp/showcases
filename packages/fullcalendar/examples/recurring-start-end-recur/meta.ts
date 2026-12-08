// fullcalendar example: Recurrence Window with startRecur and endRecur
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Recurrence Window with startRecur and endRecur',
  summary:
    'startRecur and endRecur fence a repeating event into a date range. endRecur is exclusive, like every end date, so a six-week course ends the day after its last session.',
  section: 'Recurring Events',
  tags: ['startRecur', 'endRecur', 'daysOfWeek', 'recurring'],
  docs: ['pages/fullcalendar-io/docs/recurring-events-md.md', 'pages/fullcalendar-io/docs/event-parsing-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
