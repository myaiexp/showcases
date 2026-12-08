// fullcalendar example: Move Only or Resize Only
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Move Only or Resize Only',
  summary:
    'editable switches both on, but eventStartEditable and eventDurationEditable split them: events that can be moved but not stretched, or stretched but not moved. Events show which gestures are live right now.',
  section: 'Dragging & Resizing',
  tags: ['eventStartEditable', 'eventDurationEditable', 'editable', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventStartEditable-md.md',
    'pages/fullcalendar-io/docs/eventDurationEditable-md.md',
    'pages/fullcalendar-io/docs/editable-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
