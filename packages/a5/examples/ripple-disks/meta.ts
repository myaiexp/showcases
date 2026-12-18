// a5 example: Raindrops on a Pentagon Pond
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Raindrops on a Pentagon Pond",
  summary: "Random drops land on a pond of pentagons; each sends out rings, gridDisk(k) minus gridDisk(k - 1), that expand and fade while several overlap.",
  section: "Highlights",
  tags: ["gridDisk", "uncompact", "cellToBoundary", "lonLatToCell"],
  docs: ["repo/docs/api-reference/traversal.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
