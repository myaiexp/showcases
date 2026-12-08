// fullcalendar example: Events Linked by groupId
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Events Linked by groupId',
  summary:
    'Events that share a groupId move together. Changing one with setDates or moveDates changes all of them, which is how a multi-day course with a lecture each day stays in step.',
  section: 'Event Model',
  tags: ['groupId', 'moveDates', 'setProp'],
  docs: [
    'pages/fullcalendar-io/docs/event-parsing-md.md',
    'pages/fullcalendar-io/docs/Event-moveDates-md.md',
    'pages/fullcalendar-io/docs/Event-setProp-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
