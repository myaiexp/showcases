// fullcalendar example: Drag Feel: Distance, Revert and Scroll
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag Feel: Distance, Revert and Scroll',
  summary:
    'eventDragMinDistance is how far the pointer must move before a drag starts, dragRevertDuration is how long a refused drop takes to slide back, and dragScroll controls auto-scrolling near an edge. Tweak all three against an event that can only live in office hours.',
  section: 'Dragging & Resizing',
  tags: ['eventDragMinDistance', 'dragRevertDuration', 'dragScroll', 'eventConstraint', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventDragMinDistance-md.md',
    'pages/fullcalendar-io/docs/dragRevertDuration-md.md',
    'pages/fullcalendar-io/docs/dragScroll-md.md',
    'pages/fullcalendar-io/docs/eventConstraint-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
