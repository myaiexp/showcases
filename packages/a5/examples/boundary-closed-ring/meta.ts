// a5 example: Closed and Open Rings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Closed and Open Rings",
  summary: "The same cell's boundary with closedRing true and false: the closed ring repeats its first point and draws the last edge, the open ring stops one point short.",
  section: "Indexing",
  tags: ["cellToBoundary", "lonLatToCell"],
  docs: ["repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
