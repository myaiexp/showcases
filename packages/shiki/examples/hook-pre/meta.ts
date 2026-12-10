// shiki example: pre hook restyles the block
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'pre hook restyles the block',
  summary:
    'The pre hook receives the outer pre element. It sets a data attribute and replaces the inline style, here swapping the background and adding a coloured left border for each language, then writes the style string it produced under the code.',
  section: 'Transformers',
  tags: ['pre', 'properties', 'style', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
