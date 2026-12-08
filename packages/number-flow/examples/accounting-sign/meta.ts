// number-flow example: Accounting Sign
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Accounting Sign',
  summary:
    "Two currency flows share one balance that crosses zero: currencySign 'standard' puts a minus sign in front, 'accounting' wraps the negative in parentheses.",
  section: 'Format and locales',
  tags: ['format', 'currency', 'currencySign', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
