// fullcalendar example: All-Day Slot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'All-Day Slot',
  summary:
    'TimeGrid view reserves a row at the top for all-day events. allDaySlot false removes it, and with it every all-day event in that view.',
  section: 'TimeGrid View',
  tags: ['allDaySlot', 'allDay', 'timeGridWeek'],
  docs: ['pages/fullcalendar-io/docs/allDaySlot-md.md', 'pages/fullcalendar-io/docs/timegrid-view-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
