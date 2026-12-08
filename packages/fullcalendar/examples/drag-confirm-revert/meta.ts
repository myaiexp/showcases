// fullcalendar example: Confirm a Change, or Revert It
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Confirm a Change, or Revert It',
  summary:
    'eventChange hands over oldEvent and a revert function whenever an event is dragged, resized or edited. A confirmation panel keeps or undoes the change, the pattern for saving to a server only after approval.',
  section: 'Dragging & Resizing',
  tags: ['eventChange', 'revert', 'oldEvent', 'eventDrop', 'eventResize'],
  docs: [
    'pages/fullcalendar-io/docs/eventChange-md.md',
    'pages/fullcalendar-io/docs/eventDrop-md.md',
    'pages/fullcalendar-io/docs/eventResize-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
