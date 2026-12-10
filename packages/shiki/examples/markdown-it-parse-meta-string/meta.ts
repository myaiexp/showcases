// shiki example: markdown-it parseMetaString feeding a transformer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "markdown-it parseMetaString feeding a transformer",
  summary:
    'A title="app.ts" in a fence is parsed by parseMetaString into meta, and a small transformer prints it as a bar above the code. A fence without a title gets no bar.',
  section: "@shikijs/markdown-it",
  tags: ['parseMetaString', 'meta', 'transformers', 'fromHighlighter'],
  docs: [
    'repo/docs/packages/markdown-it.md',
    'repo/packages/markdown-it/src/index.ts',
    'repo/packages/markdown-it/src/core.ts',
    'repo/packages/markdown-it/src/common.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
