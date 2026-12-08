// number-flow example: String Values
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'String Values',
  summary:
    "Passes numeric strings to update(): the sum of two decimals added as strings stays exact next to the same sum computed with floats, both formatted with maximumFractionDigits 20.",
  section: 'Basic usage',
  tags: ['update', 'format', 'maximumFractionDigits', 'string value'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/formatter.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
