// shiki example: Remove comments but keep their lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Remove comments but keep their lines',
  summary:
    'removeEmptyLines defaults to true, so a line holding only a comment disappears entirely. Set it to false and the lines stay as empty rows, which keeps the line numbers of the original code.',
  section: '@shikijs/transformers',
  tags: ['transformerRemoveComments', 'removeEmptyLines', 'includeExplanation'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/remove-comments.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
