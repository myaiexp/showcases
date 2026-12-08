// number-flow example: Spring Easing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spring Easing',
  summary:
    "Writes out a 49-point linear() easing that models a damped spring and uses it in transformTiming, next to a flow with the default easing; the spring version overshoots then settles.",
  section: 'Timings',
  tags: ['transformTiming', 'easing', 'linear()', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
