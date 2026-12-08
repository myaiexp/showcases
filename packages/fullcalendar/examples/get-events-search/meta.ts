// fullcalendar example: Search Events with getEvents
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Search Events with getEvents',
  summary:
    'Calendar::getEvents returns every event in memory, so search, counting and bulk edits are plain array code. Typing in the box highlights matching events with setProp and counts them; clearing it restores the originals.',
  section: 'Event Model',
  tags: ['getEvents', 'setProp', 'color', 'filter'],
  docs: [
    'pages/fullcalendar-io/docs/Calendar-getEvents-md.md',
    'pages/fullcalendar-io/docs/Event-setProp-md.md',
    'pages/fullcalendar-io/docs/event-object-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
