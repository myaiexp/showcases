// fullcalendar example: Lazy Fetching
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lazy Fetching',
  summary:
    'By default lazyFetching keeps what was already fetched, so moving from a month to a week inside it costs nothing. Turn it off and every navigation asks the source again. A counter shows the number of calls.',
  section: 'Event Sources',
  tags: ['lazyFetching', 'events', 'function', 'setOption'],
  docs: ['pages/fullcalendar-io/docs/lazyFetching-md.md', 'pages/fullcalendar-io/docs/events-function-md.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
