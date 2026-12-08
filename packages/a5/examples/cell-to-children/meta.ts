// a5 example: cellToChildren
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cellToChildren",
  summary: "The four children of a cell, numbered in the order cellToChildren returns them, a line threading their centres in that order. Ask for childResolution 2 or 3 levels down and the line shows the curve.",
  section: "Hierarchy",
  tags: ["cellToChildren", "cellToLonLat", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/technical/index-encoding.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
