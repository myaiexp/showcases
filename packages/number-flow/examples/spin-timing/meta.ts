// number-flow example: Spin Timing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spin Timing',
  summary:
    "Two flows share a 1800 ms transformTiming; the left leaves spinTiming unset so its digits spin as slowly as the layout slides, the right sets spinTiming to 250 ms for fast spins and a slow glide.",
  section: 'Timings',
  tags: ['spinTiming', 'transformTiming', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
