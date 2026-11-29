// mosaic-vgplot example: Inputs dashboard: menus, search and table
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Inputs dashboard: menus, search and table",
  summary:
    "Two menus and a search box share one intersect Selection, and a table and a histogram filter by it. It is the docs' athletes dashboard, built from the menu, search and table snippets.",
  section: "Inputs",
  tags: ["menu", "search", "table", "hconcat", "vconcat", "Selection.intersect", "filterBy"],
  docs: [
    "repo/docs/inputs/index.md",
    "repo/docs/api/inputs/menu.md",
    "repo/docs/api/inputs/search.md",
    "repo/docs/api/inputs/table.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
