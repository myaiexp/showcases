// a5 example: Life on Pentagons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Life on Pentagons",
  summary: "A cellular automaton on a few hundred pentagons around Paris: every cell counts its alive neighbours from gridDisk (5 edge neighbours) or gridDiskVertex, and the colony reseeds when it dies out.",
  section: "Highlights",
  tags: ["gridDisk", "gridDiskVertex", "sphericalCap", "uncompact", "cellToBoundary"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
