// shiki example: Colors rendering off
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Colors rendering off",
  summary:
    "Two dual-theme renders of the same code compared by size: colorsRendering: 'none' keeps only the default theme's colours and drops every CSS variable, for when you want the themes object but only one look.",
  section: "Dual Themes",
  tags: ["codeToHtml", "colorsRendering", "themes"],
  docs: ["repo/packages/types/src/options.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
