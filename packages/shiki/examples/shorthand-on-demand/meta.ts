// shiki example: Shorthands load on demand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shorthands load on demand',
  summary:
    'The codeToHtml shorthand from shiki keeps one internal highlighter and imports a language or theme the first time it is named. Each language in turn is highlighted and the list of languages that highlighter has loaded so far grows underneath.',
  section: 'Engines and Bundles',
  tags: ['codeToHtml', 'getSingletonHighlighter', 'getLoadedLanguages', 'shorthands'],
  docs: [
    'repo/docs/guide/shorthands.md',
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
