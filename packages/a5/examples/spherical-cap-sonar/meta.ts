// a5 example: Sonar Sweep
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sonar Sweep",
  summary: "A sonar pulse expands from three cities: sphericalCap gives a disk of cells for each radius, and the cells each new radius adds light up and fade as the pulse moves on.",
  section: "Highlights",
  tags: ["sphericalCap", "uncompact", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
