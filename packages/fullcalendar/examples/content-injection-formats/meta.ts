// fullcalendar example: Five Ways to Inject Content
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Five Ways to Inject Content',
  summary:
    'A *Content setting such as eventContent takes plain text, { html }, { domNodes }, a virtual DOM node from fullcalendar/preact, or a function returning any of them. One week shows each format on its own event.',
  section: 'Getting Started',
  tags: ['content injection', 'eventContent', 'domNodes', 'html', 'createElement', 'fullcalendar/preact'],
  docs: [
    'pages/fullcalendar-io/docs/content-injection-md.md',
    'pages/fullcalendar-io/docs/vanilla-js-md.md',
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
