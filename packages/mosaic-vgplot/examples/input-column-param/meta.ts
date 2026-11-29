// mosaic-vgplot example: A menu that picks the column
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A menu that picks the column",
  summary:
    "column(param) puts a Param where a column name goes. A menu writes the column name into the Param, and the scatterplot's y channel switches to that column.",
  section: "Inputs",
  tags: ["column", "Param.value", "menu", "options", "dot"],
  docs: [
    "repo/docs/api/sql/expressions.md",
    "repo/docs/api/inputs/menu.md",
    "repo/docs/core/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
