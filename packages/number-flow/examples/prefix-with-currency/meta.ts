// number-flow example: Prefix With Currency
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Prefix With Currency',
  summary:
    "Puts numberPrefix 'from ' in front of a USD price (and swaps it for only or up to), so the words fade in and out around the rolling currency amount.",
  section: 'Prefix and suffix',
  tags: ['numberPrefix', 'format', 'currency', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
