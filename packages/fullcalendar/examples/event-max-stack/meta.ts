// fullcalendar example: Stack Limit in a Time Grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stack Limit in a Time Grid',
  summary:
    'In time grids, eventMaxStack limits how many events sit side by side when they overlap. The rest become one rectangle that opens the same popover. Five meetings at one time show how the number changes the layout.',
  section: 'Event Popover',
  tags: ['eventMaxStack', 'columnMoreLinkClass', 'moreLinkClick', 'setOption'],
  docs: [
    'pages/fullcalendar-io/docs/eventMaxStack-md.md',
    'pages/fullcalendar-io/docs/event-popover-md.md',
    'pages/fullcalendar-io/docs/column-more-link-render-hooks-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
