// fullcalendar example: Custom View From Scratch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom View From Scratch',
  summary:
    'A view config object with a content function draws any markup you like. This one uses sliceEvents to count the events in the visible range and renders a tiny bar chart, one bar per day.',
  section: 'Custom Views',
  tags: ['views', 'content', 'sliceEvents', 'className', 'didMount', 'willUnmount', 'domNodes'],
  docs: [
    'pages/fullcalendar-io/docs/custom-view-with-js-md.md',
    'pages/fullcalendar-io/docs/custom-views-md.md',
    'pages/fullcalendar-io/docs/content-injection-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
