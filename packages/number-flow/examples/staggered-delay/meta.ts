// number-flow example: Staggered Delay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Staggered Delay',
  summary:
    "Five two-digit flows give transformTiming and spinTiming a delay that grows by 140 ms per flow, so the same roll ripples across the row from left to right.",
  section: 'Timings',
  tags: ['transformTiming', 'spinTiming', 'delay', 'EffectTiming', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
