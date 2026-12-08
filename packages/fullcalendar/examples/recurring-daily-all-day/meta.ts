// fullcalendar example: Daily and Multi-Day Recurrence
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Daily and Multi-Day Recurrence',
  summary:
    'Leave daysOfWeek out and the event repeats every day. With no startTime it is all-day, and a duration makes each occurrence span several days, here a three-day sprint that starts every second Monday.',
  section: 'Recurring Events',
  tags: ['recurring', 'duration', 'startRecur', 'allDay'],
  docs: ['pages/fullcalendar-io/docs/recurring-events-md.md', 'pages/fullcalendar-io/docs/duration-object-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
