// fullcalendar example: Accept Only Some Draggables
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Accept Only Some Draggables',
  summary:
    'dropAccept filters which external elements the calendar takes, with a CSS selector or a function of the dragged element. Priority tickets can be dropped, ordinary ones cannot, and the rule is switchable between a selector and a function.',
  section: 'External Dragging',
  tags: ['dropAccept', 'Draggable', 'itemSelector', 'setOption'],
  docs: ['pages/fullcalendar-io/docs/dropAccept-md.md', 'pages/fullcalendar-io/docs/external-dragging-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
