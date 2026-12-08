// fullcalendar example: Snap Duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Snap Duration',
  summary:
    'Dragged and resized events jump between snap points. snapDuration defaults to the slot length, and a smaller one allows fine moves on a coarse grid. Pick a snap and the times in the log are always multiples of it.',
  section: 'Dragging & Resizing',
  tags: ['snapDuration', 'slotDuration', 'setOption', 'eventDrop'],
  docs: ['pages/fullcalendar-io/docs/snapDuration-md.md', 'pages/fullcalendar-io/docs/event-dragging-resizing-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
