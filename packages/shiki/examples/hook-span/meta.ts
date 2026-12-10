// shiki example: span hook marks every token
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'span hook marks every token',
  summary:
    'The span hook runs once per token with its line and column. It stamps data-token and a title on each span, and zebra-stripes every other token on a line, so the token boundaries Shiki chose become visible.',
  section: 'Transformers',
  tags: ['span', 'addClassToHast', 'line', 'col', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
