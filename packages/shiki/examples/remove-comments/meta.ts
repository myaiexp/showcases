// shiki example: transformerRemoveComments
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerRemoveComments',
  summary:
    'transformerRemoveComments drops every comment token using the grammar scope names Shiki records, so it needs includeExplanation set. The same snippet is shown with its comments and then without them, with lines that became empty removed too.',
  section: '@shikijs/transformers',
  tags: ['transformerRemoveComments', 'includeExplanation', 'comment scope'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/remove-comments.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
