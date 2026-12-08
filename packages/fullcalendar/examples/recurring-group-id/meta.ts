// fullcalendar example: Drag a Recurring Series with groupId
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Drag a Recurring Series with groupId',
  summary:
    'With the interaction plugin, a recurring event moves one occurrence at a time unless it has a groupId. Give the series one and dragging any occurrence moves every one of them together.',
  section: 'Recurring Events',
  tags: ['groupId', 'editable', 'recurring', 'interaction'],
  docs: ['pages/fullcalendar-io/docs/recurring-events-md.md', 'pages/fullcalendar-io/docs/event-parsing-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
