// number-flow example: Social Stats
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Social Stats',
  summary:
    'A post’s views, likes, shares and replies in the docs’ compact notation: as the counts climb, 999.9K rolls over to 1M and the unit letter (its own compact part, tinted here) fades from K to M.',
  section: 'Highlights',
  tags: ['format', 'notation', 'compact', 'maximumFractionDigits', '::part(compact)'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/formatter.ts',
    'repo/packages/number-flow/src/ssr.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
