// shiki example: A VS Code theme file
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A VS Code theme file",
  summary:
    "A theme in the shape VS Code extensions ship: colors for the editor and tokenColors for the code. Shiki reads tokenColors when settings is missing and takes the background and foreground from editor.background and editor.foreground.",
  section: "Themes",
  tags: ["loadTheme", "tokenColors", "colors", "createHighlighter"],
  docs: ["repo/docs/guide/load-theme.md", "repo/packages/types/src/themes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
