// fullcalendar example: Keyboard-Focusable Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keyboard-Focusable Events',
  summary:
    'eventInteractive decides whether events can be reached with the Tab key. Left unset, an event is focusable when it has a url, an interactive flag of its own, or the calendar has an eventClick handler. A counter reads the real tabindex of every event.',
  section: 'Accessibility',
  tags: ['eventInteractive', 'interactive', 'url', 'eventClick', 'tabindex'],
  docs: [
    'pages/fullcalendar-io/docs/eventInteractive-md.md',
    'pages/fullcalendar-io/docs/accessibility-md.md',
    'pages/fullcalendar-io/docs/event-parsing-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
