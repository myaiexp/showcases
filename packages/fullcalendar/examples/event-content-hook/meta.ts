// fullcalendar example: Custom Event Content
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Event Content',
  summary:
    'eventContent replaces what is inside an event. It is called with the timeText, the event and flags such as isShort and isNarrow, so a short event can drop its second line. Here each appointment gets an initials badge built from DOM nodes.',
  section: 'Event Render Hooks',
  tags: ['eventContent', 'domNodes', 'isShort', 'isNarrow', 'timeText', 'extendedProps'],
  docs: ['pages/fullcalendar-io/docs/event-render-hooks-md.md', 'pages/fullcalendar-io/docs/content-injection-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
