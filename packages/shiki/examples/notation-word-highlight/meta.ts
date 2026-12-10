// shiki example: transformerNotationWordHighlight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerNotationWordHighlight',
  summary:
    'A comment saying code word:Hello highlights every occurrence of that word in the code that follows, wrapping it in a span with the class highlighted-word. Several words can be asked for in separate comments.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationWordHighlight', '[!code word:Hello]', 'highlighted-word'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/notation-highlight-word.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
