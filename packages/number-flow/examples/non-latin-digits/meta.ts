// number-flow example: Non-Latin Digits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Non-Latin Digits',
  summary:
    'In an Arabic locale Intl prints Arabic-Indic digits, and number-flow turns each digit character into a number with parseInt, which gives NaN for them. Setting numberingSystem "latn" in the format keeps the locale\'s other symbols and restores the digits.',
  section: 'Limitations',
  tags: ['locales', 'numberingSystem', 'ar-EG', 'parseInt', 'format', 'limitations'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/formatter.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
