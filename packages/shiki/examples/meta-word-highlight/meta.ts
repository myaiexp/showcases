// shiki example: transformerMetaWordHighlight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerMetaWordHighlight',
  summary:
    'Words written between slashes in the code fence meta, such as /Hello/, are found in the code and wrapped in a span with the class highlighted-word. Several words can be given, and the card cycles through the meta strings.',
  section: '@shikijs/transformers',
  tags: ['transformerMetaWordHighlight', 'meta', '__raw', 'highlighted-word'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/meta-highlight-word.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
