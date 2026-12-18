// number-flow example: Pricing Plans
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pricing Plans',
  summary:
    'Three plan cards in one <number-flow-group>: switching to yearly billing rolls each currency price (trailingZeroDisplay stripIfInteger, so $86.40 shows cents and $950 drops them) and fades the numberSuffix from /mo to /yr, while a percent badge counts up to the saving.',
  section: 'Highlights',
  tags: ['numberSuffix', 'numberPrefix', 'trailingZeroDisplay', 'currency', 'number-flow-group', '::part(suffix)'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/group.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
