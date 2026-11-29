// mosaic-vgplot example: search with autocomplete
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "search with autocomplete",
  summary:
    "A search box with a table and column offers the column's values as autocomplete suggestions. As you type, it publishes a contains predicate that the table below filters by.",
  section: "Inputs",
  tags: ["search", "from", "column", "type", "filterBy", "table"],
  docs: [
    "repo/docs/inputs/index.md",
    "repo/docs/api/inputs/search.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
