// mosaic-vgplot example: table sorting by header
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "table sorting by header",
  summary:
    "Clicking a column header sorts the table by that column in the database, and clicking again reverses it. The current rows are dropped and a sorted batch is requested.",
  section: "Inputs",
  tags: ["table", "sort", "orderby", "columns"],
  docs: [
    "repo/docs/inputs/index.md",
    "repo/docs/api/inputs/table.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
