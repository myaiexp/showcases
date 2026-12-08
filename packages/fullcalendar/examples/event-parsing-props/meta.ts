// fullcalendar example: Event Parsing Properties
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Parsing Properties',
  summary:
    'Every event is a plain object that FullCalendar parses. Here each one leans on a different property: id, start and an exclusive end, allDay, url, className, color and contrastColor, display, editable, and extendedProps for anything else.',
  section: 'Event Model',
  tags: [
    'events',
    'id',
    'start',
    'end',
    'allDay',
    'url',
    'className',
    'color',
    'contrastColor',
    'display',
    'extendedProps',
  ],
  docs: [
    'pages/fullcalendar-io/docs/event-model-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
    'pages/fullcalendar-io/docs/event-object-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
