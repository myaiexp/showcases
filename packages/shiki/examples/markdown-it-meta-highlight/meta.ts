// shiki example: markdown-it fence meta string highlighting lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "markdown-it fence meta string highlighting lines",
  summary:
    'A text field edits the meta after the language in a fence, such as {1,4} or {2-3}, and the matching lines light up. The plugin passes the raw info string on as meta for transformerMetaHighlight.',
  section: "@shikijs/markdown-it",
  tags: ['transformerMetaHighlight', 'meta', 'fromHighlighter', '__raw'],
  docs: [
    'repo/docs/packages/markdown-it.md',
    'repo/packages/markdown-it/src/index.ts',
    'repo/packages/markdown-it/src/core.ts',
    'repo/packages/markdown-it/src/common.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
