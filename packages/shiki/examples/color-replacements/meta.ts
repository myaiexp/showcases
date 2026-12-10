// shiki example: Colour replacements
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Colour replacements",
  summary:
    "Min Dark with its pink swapped for blue, then for gold, without writing a theme. colorReplacements maps colours the theme uses to new ones, keyed by lowercase hex, and works on codeToHtml and codeToHast options or on the theme itself.",
  section: "Theme Colors",
  tags: ["codeToHtml", "colorReplacements"],
  docs: ["repo/docs/guide/theme-colors.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
