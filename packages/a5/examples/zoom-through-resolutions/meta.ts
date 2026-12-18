// a5 example: Zoom Through 31 Resolutions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom Through 31 Resolutions",
  summary: "One point in Paris, indexed at every resolution from 0 to 20 while the map zooms in step with cellEdgeLengthAvg, so its cell and the ring around it keep the same size on screen.",
  section: "Highlights",
  tags: ["lonLatToCell", "gridDisk", "uncompact", "cellArea", "cellEdgeLengthAvg", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/traversal.md", "repo/docs/api-reference/cell-info.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
