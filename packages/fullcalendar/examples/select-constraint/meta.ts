// fullcalendar example: Select Constraint
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Select Constraint',
  summary:
    "selectConstraint limits where a selection may land. It takes 'businessHours', an event groupId or a plain window object, here weekdays between 10:00 and 16:00 only.",
  section: 'Date Selecting',
  tags: ['selectConstraint', 'businessHours', 'selectable', 'select'],
  docs: [
    'pages/fullcalendar-io/docs/selectConstraint-md.md',
    'pages/fullcalendar-io/docs/eventConstraint-md.md',
    'pages/fullcalendar-io/docs/selectable-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
