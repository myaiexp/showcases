// fullcalendar example: eventSlicing Around a +more Link
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'eventSlicing Around a +more Link',
  summary:
    'When a cell overflows, eventSlicing decides whether a multi-day event is cut into pieces around the +more link or hidden whole. Slicing keeps more of it visible but fragments it; turning it off treats the event as one unit.',
  section: 'Event Display',
  tags: ['eventSlicing', 'dayMaxEvents', 'setOption'],
  docs: ['pages/fullcalendar-io/docs/eventSlicing-md.md', 'pages/fullcalendar-io/docs/dayMaxEvents-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
