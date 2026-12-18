// fullcalendar example: Book a Slot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Book a Slot',
  summary:
    'An appointment picker in Monarch’s green palette: drag across free time to book it. Selection is held to opening hours (selectConstraint) and cannot cover a taken slot (selectOverlap: false); select() turns the pick into an event.',
  section: 'Highlights',
  tags: [
    'selectable',
    'selectMirror',
    'selectConstraint',
    'selectOverlap',
    'select',
    'Calendar::select',
    'Calendar::unselect',
    'businessHours',
    'color palettes',
  ],
  docs: [
    'pages/fullcalendar-io/docs/date-clicking-selecting-md.md',
    'pages/fullcalendar-io/docs/selectable-md.md',
    'pages/fullcalendar-io/docs/selectMirror-md.md',
    'pages/fullcalendar-io/docs/selectConstraint-md.md',
    'pages/fullcalendar-io/docs/selectOverlap-md.md',
    'pages/fullcalendar-io/docs/select-callback-md.md',
    'pages/fullcalendar-io/docs/Calendar-select-md.md',
    'pages/fullcalendar-io/docs/Calendar-unselect-md.md',
    'pages/fullcalendar-io/docs/businessHours-md.md',
    'pages/fullcalendar-io/docs/color-palettes-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
