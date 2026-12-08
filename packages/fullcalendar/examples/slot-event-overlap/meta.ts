// fullcalendar example: Slot Event Overlap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slot Event Overlap',
  summary:
    'Concurrent events in TimeGrid view normally overlap, each hiding at most half of its neighbour. slotEventOverlap false splits the column so no event covers another.',
  section: 'TimeGrid View',
  tags: ['slotEventOverlap', 'timeGridDay', 'overlap'],
  docs: ['pages/fullcalendar-io/docs/slotEventOverlap-md.md', 'pages/fullcalendar-io/docs/timegrid-view-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
