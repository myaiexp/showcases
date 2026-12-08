// fullcalendar example: Select Allow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Select Allow',
  summary:
    'selectAllow gets every candidate selection while you drag and returns true or false. This one only allows slots of at most two hours that stay inside one day, and logs why a selection was refused.',
  section: 'Date Selecting',
  tags: ['selectAllow', 'selectable', 'select', 'selectMirror'],
  docs: ['pages/fullcalendar-io/docs/selectAllow-md.md', 'pages/fullcalendar-io/docs/selectable-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
