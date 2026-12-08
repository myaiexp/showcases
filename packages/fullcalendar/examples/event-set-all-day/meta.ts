// fullcalendar example: Toggle All-Day with setAllDay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Toggle All-Day with setAllDay',
  summary:
    'setAllDay flips an event between the all-day row and the time grid. By default the duration resets; with maintainDuration it is kept as close as whole days allow.',
  section: 'Event Model',
  tags: ['setAllDay', 'maintainDuration', 'allDay'],
  docs: ['pages/fullcalendar-io/docs/Event-setAllDay-md.md', 'pages/fullcalendar-io/docs/allDayMaintainDuration-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
