// number-flow example: Locale Tour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Locale Tour',
  summary:
    "Formats one number in en-US, de-DE, fr-FR, de-CH, ja-JP and en-IN with the locales property, so each cell uses its own digit grouping and decimal mark while all six roll to the next value.",
  section: 'Format and locales',
  tags: ['locales', 'format', 'minimumFractionDigits', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
