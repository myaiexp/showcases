// fullcalendar example: Event Minimum Height
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Minimum Height',
  summary:
    'A five-minute event would be a sliver in TimeGrid view, so eventMinHeight keeps every event tall enough to read. Quick calls and reminders stay clickable.',
  section: 'TimeGrid View',
  tags: ['eventMinHeight', 'timeGridDay', 'slotDuration'],
  docs: ['pages/fullcalendar-io/docs/eventMinHeight-md.md', 'pages/fullcalendar-io/docs/timegrid-view-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
