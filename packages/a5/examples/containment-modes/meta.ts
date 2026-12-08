// a5 example: Centre vs Overlapping Containment
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Centre vs Overlapping Containment",
  summary: "One tilted rectangle indexed twice: 'center' keeps cells whose centre is inside, 'overlapping' adds every cell that touches it. difference() picks out the extra cells. Rotate the rectangle to see both change.",
  section: "Indexing",
  tags: ["polygonToCells", "difference", "uncompact", "count", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/coverings.md", "repo/docs/api-reference/compaction.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
