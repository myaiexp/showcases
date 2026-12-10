// shiki example: transformerMetaHighlight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerMetaHighlight',
  summary:
    'transformerMetaHighlight reads line numbers written in braces in the code fence meta, such as {1,3-4}, and gives those lines the class highlighted. The meta string is passed as meta.__raw, and the card steps through different selections.',
  section: '@shikijs/transformers',
  tags: ['transformerMetaHighlight', 'meta', '__raw', 'highlighted'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/meta-highlight.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
