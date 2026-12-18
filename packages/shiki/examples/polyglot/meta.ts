// shiki example: Hello in 24 languages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hello in 24 languages',
  summary:
    'Python, Rust, Go, Haskell, Zig, SQL, Fortran and seventeen more, each highlighted by the same grammar VS Code uses for it. Shiki bundles over 240 languages as lazy chunks, and codeToHtml loads a grammar only the first time it is asked for.',
  section: 'Highlights',
  tags: ['codeToHtml', 'bundledLanguagesInfo', 'lang'],
  docs: ['repo/docs/languages.md', 'repo/docs/guide/shorthands.md', 'repo/packages/types/src/langs.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
