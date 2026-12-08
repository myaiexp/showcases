// fullcalendar example: Format an Event's Span
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Format an Event's Span",
  summary:
    "Event::formatRange turns an event's start and end into one string with any date formatter, including the shorthand where a shared month or day is written once. An event with no end formats its start alone.",
  section: 'Event Model',
  tags: ['formatRange', 'Date Formatting'],
  docs: ['pages/fullcalendar-io/docs/Event-formatRange-md.md', 'pages/fullcalendar-io/docs/Calendar-formatRange-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
