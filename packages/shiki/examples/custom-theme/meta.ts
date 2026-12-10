// shiki example: A theme of your own
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A theme of your own",
  summary:
    "A theme written as a plain object: a name, default colours, and settings that map TextMate scopes (comment, string, keyword\u2026) to a foreground and a font style. Pick a palette and the highlighter reloads the theme; nothing else changes.",
  section: "Themes",
  tags: ["createHighlighter", "loadTheme", "settings", "scope", "foreground", "fontStyle", "fg", "bg"],
  docs: ["repo/docs/guide/load-theme.md", "repo/packages/types/src/themes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
