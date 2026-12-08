// number-flow example: Settle Flash
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Settle Flash',
  summary:
    'When animationsfinish fires, a glow flashes around the number with element.animate to mark that it has settled on its new value.',
  section: 'Events',
  tags: ['animationsfinish', 'animate', 'addEventListener', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
