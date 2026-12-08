// number-flow example: Trend Down
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trend Down',
  summary:
    "Sets trend to -1: every changed digit spins downward, including when the value goes up, so a growing number still rolls down.",
  section: 'Trend',
  tags: ['trend', 'computedTrend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
