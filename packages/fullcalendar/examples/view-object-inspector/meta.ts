// fullcalendar example: View Object Inspector
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'View Object Inspector',
  summary:
    'Every handler receives a View object, and calendar.view exposes the same one. This inspector prints its type, title and the active and current ranges whenever datesSet fires.',
  section: 'View API',
  tags: [
    'view',
    'Calendar::view',
    'datesSet',
    'activeStart',
    'activeEnd',
    'currentStart',
    'currentEnd',
    'title',
    'type',
  ],
  docs: [
    'pages/fullcalendar-io/docs/view-object-md.md',
    'pages/fullcalendar-io/docs/Calendar-view-md.md',
    'pages/fullcalendar-io/docs/datesSet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
