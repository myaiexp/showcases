// number-flow example: Finish In Flight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Finish In Flight',
  summary:
    "Gives the flow 4 second timings, starts a spin and sets animated = false while it runs: the running animations finish at once and animationsfinish fires, with start and finish counters on screen.",
  section: 'Animated',
  tags: ['animated', 'animationsstart', 'animationsfinish', 'transformTiming', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
