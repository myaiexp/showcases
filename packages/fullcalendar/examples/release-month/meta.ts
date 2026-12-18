// fullcalendar example: Release Month
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Release Month',
  summary:
    'A crowded release calendar: four teams as event sources with their own colours, dayMaxEvents keeping each day to what fits with a “+N more” popover for the rest, and eventOrder putting high-priority items on top. Checkboxes add and remove whole sources.',
  section: 'Highlights',
  tags: [
    'eventSources',
    'dayMaxEvents',
    'eventOrder',
    'Calendar::addEventSource',
    'EventSource::remove',
    'Calendar::getEventSourceById',
    'event popover',
  ],
  docs: [
    'pages/fullcalendar-io/docs/eventSources-md.md',
    'pages/fullcalendar-io/docs/event-source-object-md.md',
    'pages/fullcalendar-io/docs/dayMaxEvents-md.md',
    'pages/fullcalendar-io/docs/event-popover-md.md',
    'pages/fullcalendar-io/docs/eventOrder-md.md',
    'pages/fullcalendar-io/docs/Calendar-addEventSource-md.md',
    'pages/fullcalendar-io/docs/Calendar-getEventSourceById-md.md',
    'pages/fullcalendar-io/docs/EventSource-remove-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
