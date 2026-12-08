// fullcalendar example: Events from a Function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Events from a Function',
  summary:
    'An events function is called with the range the view needs, so events can be made for exactly those days. Here every visible day gets a sales figure, and the log shows the range asked for each time you navigate.',
  section: 'Event Sources',
  tags: ['events', 'function', 'startStr', 'endStr', 'successCallback', 'lazyFetching'],
  docs: ['pages/fullcalendar-io/docs/events-function-md.md', 'pages/fullcalendar-io/docs/lazyFetching-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
