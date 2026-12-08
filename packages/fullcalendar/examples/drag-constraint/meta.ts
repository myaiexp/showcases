// fullcalendar example: Constrain Dragging
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Constrain Dragging',
  summary:
    'eventConstraint keeps dragged and resized events inside business hours, inside the span of other events that share a groupId, or inside an explicit time window. The shaded area shows where an event may live.',
  section: 'Dragging & Resizing',
  tags: ['eventConstraint', 'businessHours', 'groupId', 'constraint', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventConstraint-md.md',
    'pages/fullcalendar-io/docs/event-dragging-resizing-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
