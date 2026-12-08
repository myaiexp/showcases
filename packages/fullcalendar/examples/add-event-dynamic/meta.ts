// fullcalendar example: Add Events with addEvent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add Events with addEvent',
  summary:
    'Calendar::addEvent takes a plain object, parses it, puts it on the calendar and returns the Event Object. Click a slot-sized button to drop a new appointment in; the returned event is what you keep to change it later.',
  section: 'Event Model',
  tags: ['addEvent', 'Event Object', 'getEvents'],
  docs: ['pages/fullcalendar-io/docs/Calendar-addEvent-md.md', 'pages/fullcalendar-io/docs/event-model-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
