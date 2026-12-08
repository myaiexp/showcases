// number-flow example: Price Per Month
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Price Per Month',
  summary:
    "The docs suffix snippet: a USD price with trailingZeroDisplay 'stripIfInteger' and numberSuffix '/mo', with the suffix shrunk and muted through number-flow::part(suffix).",
  section: 'Prefix and suffix',
  tags: ['numberSuffix', 'format', 'trailingZeroDisplay', 'currency', '::part(suffix)', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
