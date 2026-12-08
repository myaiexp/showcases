// fullcalendar example: Sync a List with eventsSet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sync a List with eventsSet',
  summary:
    'eventsSet fires after event data is initialised or changed in any way and hands over every event in memory. That makes it the one hook an outside list needs to stay in step with the calendar.',
  section: 'Event Model',
  tags: ['eventsSet', 'getEvents', 'addEvent', 'remove'],
  docs: [
    'pages/fullcalendar-io/docs/eventsSet-md.md',
    'pages/fullcalendar-io/docs/Calendar-getEvents-md.md',
    'pages/fullcalendar-io/docs/Calendar-addEvent-md.md',
    'pages/fullcalendar-io/docs/Event-remove-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
