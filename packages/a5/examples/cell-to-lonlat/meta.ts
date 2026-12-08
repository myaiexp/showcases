// a5 example: cellToLonLat
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "cellToLonLat",
  summary: "The cells around a point, each with its centre from cellToLonLat. The point snaps to the centre of its own cell, and the line shows how far it moved.",
  section: "Indexing",
  tags: ["cellToLonLat", "lonLatToCell", "gridDisk", "uncompact", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/traversal.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
