// fullcalendar example: Row and Column Event Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Row and Column Event Hooks',
  summary:
    'Timed events in a time grid are column events, all-day ones are row events, and blockEventClass covers both. Each family has its own class hooks, and rowEventBeforeContent and rowEventAfterContent add decoration at the ends of a bar.',
  section: 'Event Render Hooks',
  tags: ['blockEventClass', 'rowEventClass', 'columnEventClass', 'rowEventBeforeContent', 'rowEventAfterContent'],
  docs: [
    'pages/fullcalendar-io/docs/block-event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/row-event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/column-event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
