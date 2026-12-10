// shiki example: transformerRemoveNotationEscape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerRemoveNotationEscape',
  summary:
    'Writing a notation with a backslash, as [\\!code ++], keeps a notation transformer from acting on it, which is how documentation shows the syntax itself. transformerRemoveNotationEscape then drops the backslash from the text so readers see the real notation.',
  section: '@shikijs/transformers',
  tags: ['transformerRemoveNotationEscape', 'transformerNotationDiff', '[\\!code ++]'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/remove-notation-escape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
