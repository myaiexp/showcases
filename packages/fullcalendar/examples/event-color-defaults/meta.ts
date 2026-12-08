// fullcalendar example: Calendar, Source and Event Colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Calendar, Source and Event Colours',
  summary:
    "eventColor and eventContrastColor set a default for every foreground event, a source's color overrides it, and an event's own color overrides that. Change the calendar-wide pair and only the events that did not choose their own follow.",
  section: 'Event Display',
  tags: ['eventColor', 'eventContrastColor', 'color', 'contrastColor', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventColor-md.md',
    'pages/fullcalendar-io/docs/eventContrastColor-md.md',
    'pages/fullcalendar-io/docs/event-display-md.md',
    'pages/fullcalendar-io/docs/event-source-object-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
