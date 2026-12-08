// number-flow example: Fraction Digits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fraction Digits',
  summary:
    "Three number-flows show one value with maximumFractionDigits 0, fixed two decimals and up to four decimals, so trailing digits appear, vanish and pad with zeros as the value changes.",
  section: 'Format and locales',
  tags: ['format', 'minimumFractionDigits', 'maximumFractionDigits', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
