// shiki example: Focus several lines at once
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Focus several lines at once',
  summary:
    'The focus notation also takes a count: focus:3 on its own line focuses the three lines below it. Everything outside the block is blurred, so a function body can be singled out of a longer file.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationFocus', '[!code focus:3]', 'focused', 'range'],
  docs: ['repo/docs/packages/transformers.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
