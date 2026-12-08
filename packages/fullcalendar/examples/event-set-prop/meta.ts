// fullcalendar example: Change an Event with setProp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Change an Event with setProp',
  summary:
    'setProp rewrites any non-date property of a live event, such as title, color, display or className, and the event redraws at once. A release moves through draft, review and shipped without being re-added.',
  section: 'Event Model',
  tags: ['setProp', 'title', 'color', 'display', 'className'],
  docs: ['pages/fullcalendar-io/docs/Event-setProp-md.md', 'pages/fullcalendar-io/docs/event-object-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
