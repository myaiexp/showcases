// number-flow example: Trend Per Digit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trend Per Digit',
  summary:
    "Sets trend to 0: each digit spins on its own, up where the digit increases and down where it decreases, with no overall direction.",
  section: 'Trend',
  tags: ['trend', 'computedTrend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
