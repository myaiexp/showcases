// mosaic-vgplot example: table rows as a selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "table rows as a selection",
  summary:
    "With as, a table publishes the row under the pointer into a Selection. The scatterplot highlights the matching penguin as you move down the list.",
  section: "Inputs",
  tags: ["table", "as", "highlight", "Selection.single", "clausePoints"],
  docs: [
    "repo/docs/api/inputs/table.md",
    "repo/docs/api/core/selection.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
