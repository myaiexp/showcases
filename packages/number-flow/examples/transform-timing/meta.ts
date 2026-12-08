// number-flow example: Transform Timing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Transform Timing',
  summary:
    "Three flows get the same values with transformTiming durations of 200, 900 and 2200 ms (spinTiming left unset), so the layout slide and digit spin run fast, normal and slow side by side.",
  section: 'Timings',
  tags: ['transformTiming', 'duration', 'easing', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
