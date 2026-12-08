// fullcalendar example: The Interaction Plugin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The Interaction Plugin',
  summary:
    'eventClick and eventMouseEnter work without it, but dragging, resizing and selecting need the interaction plugin. The same editable calendar is built with and without it, and only the plugin decides whether events can be moved.',
  section: 'Plugins',
  tags: ['interactionPlugin', 'editable', 'eventClick', 'plugins'],
  docs: [
    'pages/fullcalendar-io/docs/plugin-index-md.md',
    'pages/fullcalendar-io/docs/editable-md.md',
    'pages/fullcalendar-io/docs/eventClick-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
