// fullcalendar example: Inverse Background
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inverse Background',
  summary:
    "inverse-background fills everything except the event's span. One event for opening hours with that display colours all the closed time, and events that share a groupId are treated as a single group.",
  section: 'Background Events',
  tags: ['inverse-background', 'groupId', 'display', 'eventConstraint'],
  docs: ['pages/fullcalendar-io/docs/background-events-md.md', 'pages/fullcalendar-io/docs/eventConstraint-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
