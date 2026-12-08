// fullcalendar example: Select and Unselect Methods
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Select and Unselect Methods',
  summary:
    'calendar.select takes a start and an optional end, or an object with start, end and allDay, and calendar.unselect clears it. Use them to pre-fill a booking or jump to a suggested time.',
  section: 'Date Selecting',
  tags: ['Calendar::select', 'Calendar::unselect', 'selectable', 'allDay'],
  docs: [
    'pages/fullcalendar-io/docs/Calendar-select-md.md',
    'pages/fullcalendar-io/docs/Calendar-unselect-md.md',
    'pages/fullcalendar-io/docs/selectable-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
