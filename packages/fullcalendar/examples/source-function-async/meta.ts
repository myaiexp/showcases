// fullcalendar example: Async Events and a Loading Indicator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Async Events and a Loading Indicator',
  summary:
    'An events function may return a Promise instead of using callbacks, and the loading handler fires true then false around it. A slow data source shows a spinner pill on the toolbar while it resolves.',
  section: 'Event Sources',
  tags: ['events', 'Promise', 'loading', 'function'],
  docs: ['pages/fullcalendar-io/docs/events-function-md.md', 'pages/fullcalendar-io/docs/loading-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
