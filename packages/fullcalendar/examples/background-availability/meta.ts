// fullcalendar example: Availability Windows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Availability Windows',
  summary:
    'Background events can mark when something is available, and a group constraint then keeps dragged events inside those windows. Open slots are green bands, the shared groupId turns them into the only legal drop zone, and dropping elsewhere reverts.',
  section: 'Background Events',
  tags: ['background', 'groupId', 'eventConstraint', 'constraint', 'editable'],
  docs: [
    'pages/fullcalendar-io/docs/background-events-md.md',
    'pages/fullcalendar-io/docs/eventConstraint-md.md',
    'pages/fullcalendar-io/docs/event-dragging-resizing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
