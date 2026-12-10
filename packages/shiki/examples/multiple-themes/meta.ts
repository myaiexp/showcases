// shiki example: More than two themes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "More than two themes",
  summary:
    "Three GitHub themes in one render, Light, Dark and Dimmed, picked with a data-theme attribute. Any number of named themes can go in the themes object; defaultColor chooses which is inline and the rest become CSS variables named after their keys.",
  section: "Dual Themes",
  tags: ["codeToHtml", "themes", "defaultColor", "data-theme"],
  docs: ["repo/docs/guide/dual-themes.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
