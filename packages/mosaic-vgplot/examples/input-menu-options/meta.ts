// mosaic-vgplot example: menu with explicit options and format
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "menu with explicit options and format",
  summary:
    "A menu can list its own options, as plain values or as { value, label } objects, and a format function labels the plain ones. One menu writes a Param for the dot size, the other filters by species.",
  section: "Inputs",
  tags: ["menu", "options", "format", "value", "Param.value", "Selection.single"],
  docs: [
    "repo/docs/api/inputs/menu.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
