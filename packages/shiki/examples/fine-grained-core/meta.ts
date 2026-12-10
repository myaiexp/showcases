// shiki example: A fine-grained bundle with createHighlighterCore
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A fine-grained bundle with createHighlighterCore',
  summary:
    'shiki/core contains no languages or themes: each one is imported as a module and passed in, so a bundler includes only those. Three themes arrive three ways (static import, dynamic import, loadTheme after creation) and the loaded lists are read back from the highlighter.',
  section: 'Engines and Bundles',
  tags: ['createHighlighterCore', 'shiki/core', 'loadTheme', 'getLoadedThemes', 'getLoadedLanguages', 'createJavaScriptRegexEngine'],
  docs: [
    'repo/docs/guide/bundles.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
