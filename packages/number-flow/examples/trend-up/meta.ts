// number-flow example: Trend Up
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trend Up',
  summary:
    "Sets trend to +1: every changed digit spins upward, including when the value goes down, so a falling number still rolls up.",
  section: 'Trend',
  tags: ['trend', 'computedTrend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
