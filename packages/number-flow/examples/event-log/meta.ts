// number-flow example: Event Log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Event Log',
  summary:
    'A flow dispatches animationsstart when an update begins to animate and animationsfinish when every animation has ended. Each one is logged with the milliseconds since the example mounted.',
  section: 'Events',
  tags: ['animationsstart', 'animationsfinish', 'addEventListener', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
