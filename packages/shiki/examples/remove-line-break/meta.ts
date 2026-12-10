// shiki example: transformerRemoveLineBreak
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerRemoveLineBreak',
  summary:
    'Shiki puts a newline text node between the line spans. When CSS makes each line a block, those newlines also render and every line gets a blank line after it. transformerRemoveLineBreak deletes them, so display block lines sit tight.',
  section: '@shikijs/transformers',
  tags: ['transformerRemoveLineBreak', 'display: block'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/remove-line-breaks.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
