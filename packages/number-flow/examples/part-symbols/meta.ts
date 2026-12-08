// number-flow example: Part: symbols
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Part: symbols',
  summary:
    'Every non-digit character is a symbol part with a second name for its kind: currency, group, decimal and sign here, plus prefix and suffix for numberPrefix and numberSuffix. Each gets its own colour, matched by the legend.',
  section: 'Styling',
  tags: ['::part', 'symbol', 'currency', 'group', 'decimal', 'sign', 'prefix', 'suffix'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts', 'repo/packages/number-flow/src/formatter.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
