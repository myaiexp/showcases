// mosaic-vgplot example: menu from a table column
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "menu from a table column",
  summary:
    "Give a menu a table and a column and it fills itself with the distinct values, plus All. Writing to a Selection, it filters the scatterplot with a column = value predicate.",
  section: "Inputs",
  tags: ["menu", "from", "column", "as", "filterBy", "Selection.single"],
  docs: [
    "repo/docs/inputs/index.md",
    "repo/docs/api/inputs/menu.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
