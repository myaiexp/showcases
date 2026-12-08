// fullcalendar example: Event Order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Order',
  summary:
    'eventOrder sorts events within a day by property names, a minus for descending, or a compare function. Ordering by an extended prop puts urgent tasks first, and a function can do anything.',
  section: 'Event Display',
  tags: ['eventOrder', 'extendedProps', 'setOption'],
  docs: ['pages/fullcalendar-io/docs/eventOrder-md.md', 'pages/fullcalendar-io/docs/event-display-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
