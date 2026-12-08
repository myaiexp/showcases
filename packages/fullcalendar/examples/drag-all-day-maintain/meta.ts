// fullcalendar example: Dragging Between All-Day and Timed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dragging Between All-Day and Timed',
  summary:
    'Dropping a timed event on the all-day row, or the reverse, changes its duration to the fallback by default. allDayMaintainDuration keeps its length instead, rounded down to whole days. Toggle it and drag the event across the all-day divider.',
  section: 'Dragging & Resizing',
  tags: ['allDayMaintainDuration', 'allDay', 'defaultAllDayEventDuration', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/allDayMaintainDuration-md.md',
    'pages/fullcalendar-io/docs/event-dragging-resizing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
