// number-flow example: Trend Compare
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trend Compare',
  summary:
    "Three flows receive the same value stream with trend +1, 0 and -1 so the up, per-digit and down spin directions can be compared at once.",
  section: 'Trend',
  tags: ['trend', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
