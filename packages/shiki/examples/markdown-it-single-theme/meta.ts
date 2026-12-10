// shiki example: markdown-it fences with one Shiki theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "markdown-it fences with one Shiki theme",
  summary:
    'A short Markdown page is rendered by markdown-it, and its TypeScript fence is highlighted by the plugin\'s default export. A select re-renders the page in another theme.',
  section: "@shikijs/markdown-it",
  tags: ['@shikijs/markdown-it', 'markdownItShiki', 'theme', 'langs', 'md.use'],
  docs: [
    'repo/docs/packages/markdown-it.md',
    'repo/packages/markdown-it/src/index.ts',
    'repo/packages/markdown-it/src/core.ts',
    'repo/packages/markdown-it/src/common.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
