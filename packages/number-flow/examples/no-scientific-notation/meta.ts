// number-flow example: No Scientific Notation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'No Scientific Notation',
  summary:
    'The Format type leaves out the scientific and engineering notations, so huge values use notation "compact" instead (1.2B, or "1.2 billion" with compactDisplay long). A line shows what Intl would print for scientific, which number-flow cannot animate.',
  section: 'Limitations',
  tags: ['notation', 'compact', 'compactDisplay', 'Format', 'limitations'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/formatter.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
