// fullcalendar example: Event Colour CSS Variables
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Colour CSS Variables',
  summary:
    "Every event's outer element carries --fc-event-color and --fc-event-contrast-color, inherited by everything inside. A class hook can then build its own look from them, here a tinted card with a coloured left edge, with no per-event code.",
  section: 'Event Render Hooks',
  tags: ['--fc-event-color', '--fc-event-contrast-color', 'eventClass', 'blockEventClass', 'eventInnerClass'],
  docs: [
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/eventColor-md.md',
    'pages/fullcalendar-io/docs/eventContrastColor-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
