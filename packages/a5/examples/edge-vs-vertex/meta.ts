// a5 example: Edge vs Vertex Neighbours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Edge vs Vertex Neighbours",
  summary:
    "gridDisk and gridDiskVertex around the same cell in Madrid, overlaid: blue cells share edges, orange cells are only reached through a corner. The caption counts both.",
  section: "Traversal",
  tags: ["gridDisk", "gridDiskVertex", "count", "uncompact"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
