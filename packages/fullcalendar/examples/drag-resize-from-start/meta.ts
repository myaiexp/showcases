// fullcalendar example: Resize from the Start Edge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Resize from the Start Edge',
  summary:
    'By default only the end edge stretches. eventResizableFromStart adds a handle at the start too, and eventResize reports a startDelta and an endDelta so you can tell which edge moved.',
  section: 'Dragging & Resizing',
  tags: ['eventResizableFromStart', 'eventResize', 'startDelta', 'endDelta'],
  docs: ['pages/fullcalendar-io/docs/eventResizableFromStart-md.md', 'pages/fullcalendar-io/docs/eventResize-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
