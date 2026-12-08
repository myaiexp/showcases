// number-flow example: Trend Function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trend Function',
  summary:
    "Passes a function to trend, (oldValue, value) => number: jumps of 100 or more spin the digits up and smaller steps spin them down, and the readout shows computedTrend for each update.",
  section: 'Trend',
  tags: ['trend', 'computedTrend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
