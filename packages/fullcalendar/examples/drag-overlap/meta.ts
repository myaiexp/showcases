// fullcalendar example: Allow or Forbid Overlap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Allow or Forbid Overlap',
  summary:
    "eventOverlap false stops events being dropped onto each other, true allows it, and a function decides pair by pair. An event's own overlap flag adds a rule for just that event. Unavoidable overlaps are never moved, only refused during a drag.",
  section: 'Dragging & Resizing',
  tags: ['eventOverlap', 'overlap', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventOverlap-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
    'pages/fullcalendar-io/docs/event-dragging-resizing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
