// fullcalendar example: Shift a Whole Event with moveDates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shift a Whole Event with moveDates',
  summary:
    'moveDates adds a duration to both start and end, so the event keeps its length and slides. It accepts any duration input, such as a string, a number of milliseconds or an object with days and hours.',
  section: 'Event Model',
  tags: ['moveDates', 'Duration', 'setDates'],
  docs: ['pages/fullcalendar-io/docs/Event-moveDates-md.md', 'pages/fullcalendar-io/docs/duration-object-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
