// fullcalendar example: Event Source Options on an Array
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Source Options on an Array',
  summary:
    "Wrapping an events array in an object turns it into an Event Source Object whose options apply to every event inside it. One source sets colour, contrast colour, class name and display for a whole team's calendar, while another source is read-only.",
  section: 'Event Sources',
  tags: ['eventSources', 'events', 'color', 'contrastColor', 'className', 'editable', 'id'],
  docs: [
    'pages/fullcalendar-io/docs/events-array-md.md',
    'pages/fullcalendar-io/docs/event-source-object-md.md',
    'pages/fullcalendar-io/docs/eventSources-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
