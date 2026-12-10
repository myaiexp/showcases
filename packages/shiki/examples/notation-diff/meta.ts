// shiki example: transformerNotationDiff
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerNotationDiff',
  summary:
    'Comments that say code ++ or code -- turn into diff lines: the transformer adds the classes diff add and diff remove to the line, has-diff to the pre, and removes the comment. The card flips the transformer off to show the raw comments it consumes.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationDiff', '[!code ++]', '[!code --]', 'has-diff'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/notation-diff.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
