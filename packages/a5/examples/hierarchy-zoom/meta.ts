// a5 example: Down the Hierarchy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Down the Hierarchy",
  summary:
    "A cell is split into its children over and over with cellToChildren while the view zooms in. Each generation gets its own colour.",
  section: "Highlights",
  tags: ["cellToChildren", "getResolution", "cellEdgeLengthAvg", "cellToLonLat"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/cell-info.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
