// mosaic-vgplot example: Window: qualify keeps the top of each group
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: qualify keeps the top of each group",
  summary:
    "qualify filters on window results the way having filters aggregates. Ranking athletes inside each sport and keeping rank 1 gives the tallest of each.",
  section: "SQL: Window functions",
  tags: ["qualify", "row_number", "partitionby", "orderby", "desc", "lte"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
