// a5 example: sphericalCap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "sphericalCap",
  summary:
    "Every cell whose centre is within a radius of a cell in Paris, with the radius circle drawn over the ragged edge of the cells. Drag the slider to grow it, or click to move it.",
  section: "Traversal",
  tags: ["sphericalCap", "count", "uncompact", "cellToLonLat"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
