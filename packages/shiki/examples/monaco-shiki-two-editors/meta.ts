// shiki example: Two Shiki-highlighted editors sharing a theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two Shiki-highlighted editors sharing a theme",
  summary:
    'A Python and a Go editor sit on one page with the same Shiki theme, and a toggle swaps both between a dark and a light theme. Monaco keeps one theme per window, so two editors cannot differ.',
  section: "@shikijs/monaco",
  tags: ['shikiToMonaco', 'monaco.editor.setTheme', 'monaco.editor.create'],
  docs: [
    'repo/docs/packages/monaco.md',
    'repo/packages/monaco/src/index.ts',
    'repo/packages/monaco/src/tokenizer.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
