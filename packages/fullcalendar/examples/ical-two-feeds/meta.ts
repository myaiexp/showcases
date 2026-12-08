// fullcalendar example: Two iCalendar Feeds, Two Colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Two iCalendar Feeds, Two Colours',
  summary:
    'eventSources takes any mix of sources. Two .ics feeds, work and family, each carry their own id, colour and class name, so the calendar can overlay them and getEventSourceById can address one.',
  section: 'Plugins',
  tags: ['icalendar', 'eventSources', 'color', 'className', 'getEventSourceById', 'id'],
  docs: [
    'pages/fullcalendar-io/docs/icalendar-md.md',
    'pages/fullcalendar-io/docs/event-source-object-md.md',
    'pages/fullcalendar-io/docs/eventSources-md.md',
    'pages/fullcalendar-io/docs/Calendar-getEventSourceById-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
