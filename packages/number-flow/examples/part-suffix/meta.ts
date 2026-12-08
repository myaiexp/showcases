// number-flow example: Part: suffix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Part: suffix',
  summary:
    'The docs\' number-flow::part(suffix) rule styles numberSuffix "/mo" smaller, normal weight and muted next to a currency price. A toggle switches the rule on and off.',
  section: 'Styling',
  tags: ['::part', 'suffix', 'numberSuffix', 'currency', 'trailingZeroDisplay'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
