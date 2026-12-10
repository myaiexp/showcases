// shiki example: Replacements per theme
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Replacements per theme",
  summary:
    "A light and a dark theme rendered together, with a different replacement in each: the light theme's keyword colour goes green, the dark one's orange. Keyed by theme name, colorReplacements reaches into just one of the themes of a dual render.",
  section: "Theme Colors",
  tags: ["codeToHtml", "colorReplacements", "themes"],
  docs: ["repo/docs/guide/theme-colors.md", "repo/docs/guide/dual-themes.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
