// fullcalendar example: Select Min Distance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Select Min Distance',
  summary:
    'selectMinDistance is how far the mouse must move before a drag counts as a selection, so a plain click stays a dateClick. Raise it and short drags no longer select anything.',
  section: 'Date Selecting',
  tags: ['selectMinDistance', 'dateClick', 'select', 'selectable'],
  docs: [
    'pages/fullcalendar-io/docs/selectMinDistance-md.md',
    'pages/fullcalendar-io/docs/dateClick-md.md',
    'pages/fullcalendar-io/docs/selectable-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
