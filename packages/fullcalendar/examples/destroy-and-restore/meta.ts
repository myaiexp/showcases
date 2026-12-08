// fullcalendar example: Destroy and Restore
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Destroy and Restore',
  summary:
    'calendar.destroy() removes the calendar’s elements, handlers and data and hands the container back as it was before; a new Calendar on the same element brings it back. In between, the empty container shows as a dashed outline.',
  section: 'Getting Started',
  tags: ['Calendar::destroy', 'Calendar::render', 'Calendar'],
  docs: ['pages/fullcalendar-io/docs/Calendar-destroy-md.md', 'pages/fullcalendar-io/docs/Calendar-render-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
