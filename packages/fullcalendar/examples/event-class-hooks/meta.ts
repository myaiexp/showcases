// fullcalendar example: Event Class Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Class Hooks',
  summary:
    "eventClass, eventInnerClass, eventTitleClass and eventTimeClass add class names to the parts of every event, and each can be a function of the event info. Past events fade, today's pulse a border and the time text gets a monospace face.",
  section: 'Event Render Hooks',
  tags: ['eventClass', 'eventInnerClass', 'eventTitleClass', 'eventTimeClass', 'isPast', 'isToday', 'isFuture'],
  docs: ['pages/fullcalendar-io/docs/event-render-hooks-md.md', 'pages/fullcalendar-io/docs/event-display-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
