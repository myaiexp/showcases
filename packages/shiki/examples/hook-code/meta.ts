// shiki example: code hook labels the block
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'code hook labels the block',
  summary:
    'The code hook sees the code element that wraps all the lines. It adds a language-xxx class through addClassToHast, and CSS prints that language in the corner of the block.',
  section: 'Transformers',
  tags: ['code', 'addClassToHast', 'options.lang', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
