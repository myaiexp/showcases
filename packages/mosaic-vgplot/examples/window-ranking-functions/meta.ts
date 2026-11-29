// mosaic-vgplot example: Window: row_number, rank, dense_rank
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: row_number, rank, dense_rank",
  summary:
    "row_number numbers rows, rank leaves gaps after ties and dense_rank does not. Fifteen penguins ordered by flipper length have plenty of ties, so the three columns disagree.",
  section: "SQL: Window functions",
  tags: ["row_number", "rank", "dense_rank", "orderby", "window"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
