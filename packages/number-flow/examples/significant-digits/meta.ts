// number-flow example: Significant Digits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Significant Digits',
  summary:
    "Runs values from 0.004567 to 123456 through maximumSignificantDigits 2, maximumSignificantDigits 4 and minimumSignificantDigits 4, so rounding and zero padding follow the digit budget rather than the decimal point.",
  section: 'Format and locales',
  tags: ['format', 'maximumSignificantDigits', 'minimumSignificantDigits', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
