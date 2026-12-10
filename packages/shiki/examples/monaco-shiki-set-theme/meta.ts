// shiki example: Switching Monaco themes that come from Shiki
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Switching Monaco themes that come from Shiki",
  summary:
    'A Rust snippet in a Monaco editor changes between six Shiki themes with monaco.editor.setTheme. Every theme the highlighter loaded was turned into a Monaco theme by shikiToMonaco.',
  section: "@shikijs/monaco",
  tags: ['shikiToMonaco', 'monaco.editor.setTheme', 'defineTheme', 'getLoadedThemes'],
  docs: [
    'repo/docs/packages/monaco.md',
    'repo/packages/monaco/src/index.ts',
    'repo/packages/monaco/src/tokenizer.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
