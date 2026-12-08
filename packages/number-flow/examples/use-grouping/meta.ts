// number-flow example: Use Grouping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Use Grouping',
  summary:
    "Shows one number in es-ES with useGrouping 'auto', 'always', 'min2' and false, so four-digit values get or skip the thousands separator and the separators fade in and out as digits are added.",
  section: 'Format and locales',
  tags: ['format', 'useGrouping', 'locales', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
