// number-flow example: Digit Positions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Digit Positions',
  summary:
    'A value changes under a row of superscripts that name each digit position, as the docs write 342.5 as 3²4¹2⁰.5⁻¹. These are the keys the digits property takes: integers count up from 0 on the left of the decimal point, fractions count down from -1.',
  section: 'Digits',
  tags: ['digits', 'pos', 'formatToData', 'format', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/site/src/pages/[...framework]/_Digits.astro',
    'repo/packages/number-flow/src/formatter.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
