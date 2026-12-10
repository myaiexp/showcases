// shiki example: markdown-it defaultLanguage and fallbackLanguage
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "markdown-it defaultLanguage and fallbackLanguage",
  summary:
    'A page has a fence in a known language, one without a language and one in a language nobody loaded. Selects choose defaultLanguage and fallbackLanguage, and without a fallback the error shows.',
  section: "@shikijs/markdown-it",
  tags: ['defaultLanguage', 'fallbackLanguage', 'fromHighlighter'],
  docs: [
    'repo/docs/packages/markdown-it.md',
    'repo/packages/markdown-it/src/index.ts',
    'repo/packages/markdown-it/src/core.ts',
    'repo/packages/markdown-it/src/common.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
