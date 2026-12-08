// number-flow example: Part: sections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Part: sections',
  summary:
    'The element is built from five section parts: left (symbols before the digits), number, integer, fraction and right (symbols after). Each is outlined in its own colour and named in the legend.',
  section: 'Styling',
  tags: ['::part', 'left', 'number', 'integer', 'fraction', 'right', 'format'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/lite.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
