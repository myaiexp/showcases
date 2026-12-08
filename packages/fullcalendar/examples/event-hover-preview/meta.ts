// fullcalendar example: Hover Preview with eventMouseEnter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hover Preview with eventMouseEnter',
  summary:
    'eventMouseEnter and eventMouseLeave fire as the pointer moves over events, also without the interaction plugin. A preview panel fills in on enter and empties on leave, the same two handlers any tooltip needs.',
  section: 'Clicking & Hovering',
  tags: ['eventMouseEnter', 'eventMouseLeave', 'el', 'jsEvent'],
  docs: [
    'pages/fullcalendar-io/docs/eventMouseEnter-md.md',
    'pages/fullcalendar-io/docs/eventMouseLeave-md.md',
    'pages/fullcalendar-io/docs/event-clicking-hovering-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
