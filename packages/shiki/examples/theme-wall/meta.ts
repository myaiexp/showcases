// shiki example: All 65 themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "All 65 themes",
  summary:
    "Every bundled theme as a tile, filterable to the light or the dark ones. Each tile is one codeToHtml call naming the theme; the themes come from the tm-themes collection and load on demand.",
  section: "Themes",
  tags: ["codeToHtml", "bundledThemesInfo", "type"],
  docs: ["repo/docs/themes.md", "repo/packages/types/src/themes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
