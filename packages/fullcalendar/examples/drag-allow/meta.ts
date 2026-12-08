// fullcalendar example: eventAllow for Exact Drop Rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'eventAllow for Exact Drop Rules',
  summary:
    'eventAllow runs after the overlap and constraint checks and decides each proposed position with plain code. This one forbids moving anything into the past, and keeps the protected event off Fridays.',
  section: 'Dragging & Resizing',
  tags: ['eventAllow', 'allow', 'dropInfo', 'draggedEvent'],
  docs: [
    'pages/fullcalendar-io/docs/eventAllow-md.md',
    'pages/fullcalendar-io/docs/event-dragging-resizing-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
