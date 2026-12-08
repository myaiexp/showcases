// fullcalendar example: Select Overlap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Select Overlap',
  summary:
    'selectOverlap false stops a selection from covering existing events, and a function can decide per event, here letting selections pass over background "free" blocks but not over bookings.',
  section: 'Date Selecting',
  tags: ['selectOverlap', 'selectable', 'select', 'display background'],
  docs: [
    'pages/fullcalendar-io/docs/selectOverlap-md.md',
    'pages/fullcalendar-io/docs/selectable-md.md',
    'pages/fullcalendar-io/docs/background-events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
