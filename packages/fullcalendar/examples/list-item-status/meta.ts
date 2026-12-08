// fullcalendar example: List Item Status
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'List Item Status',
  summary:
    'listItemEventClass and listItemEventBeforeClass receive the event, so extendedProps can restyle a row and its dot. Finished tasks fade and turn grey, urgent ones go red.',
  section: 'List View',
  tags: ['listItemEventClass', 'listItemEventBeforeClass', 'listItemEventTitleClass', 'extendedProps', 'listWeek'],
  docs: [
    'pages/fullcalendar-io/docs/list-view-md.md',
    'pages/fullcalendar-io/docs/event-render-hooks-md.md',
    'pages/fullcalendar-io/docs/classname-input-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
