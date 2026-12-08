// fullcalendar example: Keep Selection While Editing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keep Selection While Editing',
  summary:
    'Clicking elsewhere on the page clears a selection (unselectAuto). unselectCancel names elements that must not clear it, so a booking form beside the calendar can be filled in without losing the dates.',
  section: 'Date Selecting',
  tags: ['unselectAuto', 'unselectCancel', 'selectable', 'unselect'],
  docs: [
    'pages/fullcalendar-io/docs/unselectAuto-md.md',
    'pages/fullcalendar-io/docs/unselectCancel-md.md',
    'pages/fullcalendar-io/docs/selectable-md.md',
    'pages/fullcalendar-io/docs/unselect-callback-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
