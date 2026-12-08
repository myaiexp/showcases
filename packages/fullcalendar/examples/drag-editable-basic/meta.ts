// fullcalendar example: Drag and Resize Handlers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag and Resize Handlers',
  summary:
    'editable with the interaction plugin lets events be dragged and resized. The six handlers fire in a fixed order, eventDragStart then eventDragStop then eventDrop for a move, and the same trio for a resize, with eventChange last. The log shows the order.',
  section: 'Dragging & Resizing',
  tags: [
    'editable',
    'eventDragStart',
    'eventDragStop',
    'eventDrop',
    'eventResizeStart',
    'eventResizeStop',
    'eventResize',
    'eventChange',
  ],
  docs: [
    'pages/fullcalendar-io/docs/editable-md.md',
    'pages/fullcalendar-io/docs/event-dragging-resizing-md.md',
    'pages/fullcalendar-io/docs/eventDragStart-md.md',
    'pages/fullcalendar-io/docs/eventDragStop-md.md',
    'pages/fullcalendar-io/docs/eventDrop-md.md',
    'pages/fullcalendar-io/docs/eventResizeStart-md.md',
    'pages/fullcalendar-io/docs/eventResizeStop-md.md',
    'pages/fullcalendar-io/docs/eventResize-md.md',
    'pages/fullcalendar-io/docs/eventChange-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
