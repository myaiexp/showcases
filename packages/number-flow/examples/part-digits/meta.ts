// number-flow example: Part: digits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Part: digits',
  summary:
    'Digits expose the parts integer-digit and fraction-digit (both also carry digit). The integer digits are white and the fraction digits amber, so the decimal point is easy to track as the number grows and shrinks.',
  section: 'Styling',
  tags: ['::part', 'integer-digit', 'fraction-digit', 'digit', 'format'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
