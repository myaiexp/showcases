// fullcalendar example: Fallback Event Durations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fallback Event Durations',
  summary:
    'Events with no end still need a length on screen. defaultTimedEventDuration sizes timed ones and defaultAllDayEventDuration sizes all-day ones, without writing an end onto the event.',
  section: 'Event Model',
  tags: ['defaultTimedEventDuration', 'defaultAllDayEventDuration', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/defaultTimedEventDuration-md.md',
    'pages/fullcalendar-io/docs/defaultAllDayEventDuration-md.md',
    'pages/fullcalendar-io/docs/forceEventDuration-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
