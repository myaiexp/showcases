// shiki example: tokens hook recolours tokens
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'tokens hook recolours tokens',
  summary:
    'The tokens hook receives the themed tokens of every line before they become HTML, and can edit them in place. This one paints every string red-orange and every number cyan, whatever the theme says.',
  section: 'Transformers',
  tags: ['tokens', 'ThemedToken', 'color', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
