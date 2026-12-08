// a5 example: cellToParent Chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cellToParent Chain",
  summary: "A cell and its parents all the way up: resolution 8, 7, … 0 and then the world cell (0n). Each parent is drawn over the last, the view zooming out to keep up.",
  section: "Hierarchy",
  tags: ["cellToParent", "getResolution", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/technical/index-encoding.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
