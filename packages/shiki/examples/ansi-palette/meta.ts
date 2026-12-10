// shiki example: ANSI colours from the theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "ANSI colours from the theme",
  summary:
    "Every ANSI colour and style, in three themes: normal and bright foregrounds, backgrounds, bold, dim, italic, underline, reverse and strikethrough. The ansi language reads the escape codes and takes the colours from each theme's terminal palette.",
  section: "Languages",
  tags: ["codeToHtml", "lang: 'ansi'"],
  docs: ["repo/docs/languages.md", "repo/packages/types/src/themes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
