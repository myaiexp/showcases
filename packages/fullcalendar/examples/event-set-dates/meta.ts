// fullcalendar example: Reschedule with setDates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reschedule with setDates',
  summary:
    'setDates changes start, end and allDay in one call, so an appointment can move to another day, change length, or become an all-day block without passing through a half-changed state.',
  section: 'Event Model',
  tags: ['setDates', 'allDay', 'start', 'end'],
  docs: ['pages/fullcalendar-io/docs/Event-setDates-md.md', 'pages/fullcalendar-io/docs/event-parsing-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
