// fullcalendar example: eventAdd, eventChange, eventRemove
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'eventAdd, eventChange, eventRemove',
  summary:
    'Three handlers report every change to the event set, whoever made it. Each gets the event and a revert function, so an audit trail can undo the last action.',
  section: 'Event Model',
  tags: ['eventAdd', 'eventChange', 'eventRemove', 'revert', 'oldEvent'],
  docs: [
    'pages/fullcalendar-io/docs/eventAdd-md.md',
    'pages/fullcalendar-io/docs/eventChange-md.md',
    'pages/fullcalendar-io/docs/eventRemove-md.md',
    'pages/fullcalendar-io/docs/Calendar-addEvent-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
