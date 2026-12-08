// fullcalendar example: Weekends
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Weekends',
  summary:
    'weekends false removes the Saturday and Sunday columns from every view. The remaining days stretch to fill the space, and events on a hidden day are not drawn.',
  section: 'Date Display',
  tags: ['weekends', 'setOption', 'dayGridMonth', 'timeGridWeek'],
  docs: ['pages/fullcalendar-io/docs/weekends-md.md', 'pages/fullcalendar-io/docs/date-display-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
