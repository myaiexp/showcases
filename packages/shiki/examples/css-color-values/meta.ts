// shiki example: Theme colours from CSS
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Theme colours from CSS",
  summary:
    "Drag the hue and the strings, keywords and background all shift, with no re-highlighting. The theme's colours are CSS values, var(--code-string) and hsl(), rather than hex, which Shiki passes through untouched, so the page's CSS drives them.",
  section: "Theme Colors",
  tags: ["createHighlighter", "foreground", "var()", "bg", "fg"],
  docs: ["repo/docs/guide/theme-colors.md", "repo/docs/guide/load-theme.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
