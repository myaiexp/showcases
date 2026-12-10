// shiki example: markdown-it fences with light and dark themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "markdown-it fences with light and dark themes",
  summary:
    'One rendered page holds a light and a dark palette in CSS variables, and a toggle flips between them without rendering again. Uses fromHighlighter with a highlighter the example owns.',
  section: "@shikijs/markdown-it",
  tags: ['fromHighlighter', 'themes', '@shikijs/markdown-it/core', '--shiki-dark'],
  docs: [
    'repo/docs/packages/markdown-it.md',
    'repo/packages/markdown-it/src/index.ts',
    'repo/packages/markdown-it/src/core.ts',
    'repo/packages/markdown-it/src/common.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
