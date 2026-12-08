// fullcalendar example: Force Event Duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Force Event Duration',
  summary:
    'By default an event with no end stays end-less and only looks one hour long. forceEventDuration writes the fallback duration into the Event Object, so event.end stops being null.',
  section: 'Event Model',
  tags: ['forceEventDuration', 'defaultTimedEventDuration', 'end', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/forceEventDuration-md.md',
    'pages/fullcalendar-io/docs/defaultTimedEventDuration-md.md',
    'pages/fullcalendar-io/docs/event-object-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
