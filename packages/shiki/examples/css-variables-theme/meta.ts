// shiki example: The CSS variables theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The CSS variables theme",
  summary:
    "One render, three palettes: the code's colours are --shiki-token-* variables, and switching a class swaps the set. createCssVariablesTheme builds a coarse theme (keywords, strings, comments, functions\u2026) that defers every colour to CSS.",
  section: "Theme Colors",
  tags: ["createCssVariablesTheme", "createHighlighter", "--shiki-token-keyword", "--shiki-foreground"],
  docs: ["repo/docs/guide/theme-colors.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
