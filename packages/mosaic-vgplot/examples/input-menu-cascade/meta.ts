// mosaic-vgplot example: menu filterBy: dependent menus
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "menu filterBy: dependent menus",
  summary:
    "A menu's filterBy narrows its own options. The nation menu lists only nations that have athletes in the chosen sport, and the table shows the athletes matching both menus.",
  section: "Inputs",
  tags: ["menu", "filterBy", "include", "Selection.intersect", "table"],
  docs: [
    "repo/docs/inputs/index.md",
    "repo/docs/api/inputs/menu.md",
    "repo/docs/api/core/selection.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
