// fullcalendar example: Per-Event and Per-Source Editable
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Per-Event and Per-Source Editable',
  summary:
    "The calendar's editable is only the default. An event's own editable, startEditable and durationEditable override it, and so do the same options on an event source. Locked events show a padlock, and the first one is switched with setProp.",
  section: 'Dragging & Resizing',
  tags: ['editable', 'startEditable', 'durationEditable', 'setProp', 'eventSources'],
  docs: [
    'pages/fullcalendar-io/docs/editable-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
    'pages/fullcalendar-io/docs/event-object-md.md',
    'pages/fullcalendar-io/docs/event-source-object-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
