// number-flow example: Currency Converter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Currency Converter',
  summary:
    'One dollar amount converted into six currencies, each flow with its own locales and currency format, so the separators, decimals (none for yen) and symbol position differ per row while every row rolls to the new amount.',
  section: 'Highlights',
  tags: ['locales', 'format', 'currency', '::part(currency)', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/index.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
