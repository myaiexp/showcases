// fullcalendar example: Serialise with toPlainObject
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Serialise with toPlainObject',
  summary:
    'toPlainObject turns an Event Object into plain data fit for JSON.stringify, with extendedProps nested or merged into the root. Pick an event to see the JSON, and flip collapseExtendedProps.',
  section: 'Event Model',
  tags: ['toPlainObject', 'toJSON', 'collapseExtendedProps'],
  docs: ['pages/fullcalendar-io/docs/Event-toPlainObject-md.md', 'pages/fullcalendar-io/docs/event-object-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
