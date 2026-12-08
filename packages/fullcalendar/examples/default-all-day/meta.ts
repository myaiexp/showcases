// fullcalendar example: Default allDay Guess
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Default allDay Guess',
  summary:
    'Without an allDay property FullCalendar guesses from the start and end strings. defaultAllDay overrides the guess for every event that leaves it out: false pushes date-only events into the time grid at midnight.',
  section: 'Event Model',
  tags: ['defaultAllDay', 'allDay', 'setOption'],
  docs: ['pages/fullcalendar-io/docs/defaultAllDay-md.md', 'pages/fullcalendar-io/docs/event-parsing-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
