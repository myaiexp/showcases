// fullcalendar example: Drag Between Two Calendars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag Between Two Calendars',
  summary:
    'Two calendars, both editable with the interaction plugin, let events be dragged from one to the other when the receiver sets droppable. eventLeave, drop, eventReceive and eventAdd each fire on the calendar they belong to, in a fixed order.',
  section: 'External Dragging',
  tags: ['droppable', 'eventLeave', 'eventReceive', 'eventAdd', 'eventRemove', 'drop', 'editable'],
  docs: [
    'pages/fullcalendar-io/docs/other-calendar-dragging-md.md',
    'pages/fullcalendar-io/docs/droppable-md.md',
    'pages/fullcalendar-io/docs/eventLeave-md.md',
    'pages/fullcalendar-io/docs/eventReceive-md.md',
    'pages/fullcalendar-io/docs/eventAdd-md.md',
    'pages/fullcalendar-io/docs/eventRemove-md.md',
    'pages/fullcalendar-io/docs/drop-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
