// fullcalendar example: List-Item Event Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'List-Item Event Hooks',
  summary:
    'Timed events in month view and every row in a list view are list items with a coloured dot. The listItemEvent hooks restyle that family: the dot (the before element), the inner wrapper and the title, without touching the block events beside them.',
  section: 'Event Render Hooks',
  tags: ['listItemEventClass', 'listItemEventBeforeClass', 'listItemEventInnerClass', 'listItemEventTitleClass'],
  docs: [
    'pages/fullcalendar-io/docs/list-item-event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
