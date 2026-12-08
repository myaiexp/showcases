// fullcalendar example: Selecting Dates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Selecting Dates',
  summary:
    'With the interaction plugin and selectable on, dragging across days selects them. The select callback receives the exclusive end and unselect fires when the selection clears, which also happens on page, view change or a click elsewhere.',
  section: 'Date Selecting',
  tags: ['selectable', 'select', 'unselect', 'interaction', 'Calendar::select', 'Calendar::unselect'],
  docs: [
    'pages/fullcalendar-io/docs/selectable-md.md',
    'pages/fullcalendar-io/docs/select-callback-md.md',
    'pages/fullcalendar-io/docs/unselect-callback-md.md',
    'pages/fullcalendar-io/docs/date-clicking-selecting-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
