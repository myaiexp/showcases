// number-flow example: Tabular Nums
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tabular Nums',
  summary:
    'The same changing value in font-variant-numeric: proportional-nums and tabular-nums. With tabular figures every digit is the same width, so the number stops shifting; the readout shows each element\'s measured width.',
  section: 'Styling',
  tags: ['font-variant-numeric', 'tabular-nums', 'proportional-nums', 'offsetWidth'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
