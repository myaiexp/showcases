// fullcalendar example: eventOrderStrict
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'eventOrderStrict',
  summary:
    'eventOrder is a preference, and FullCalendar breaks it when that makes the day more compact. eventOrderStrict true follows the order exactly, at the cost of gaps. Toggle it with a long event running across several short ones.',
  section: 'Event Display',
  tags: ['eventOrderStrict', 'eventOrder', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventOrderStrict-md.md',
    'pages/fullcalendar-io/docs/eventOrder-md.md',
    'pages/fullcalendar-io/docs/event-display-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
