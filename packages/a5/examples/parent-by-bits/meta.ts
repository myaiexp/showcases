// a5 example: Parents by Bit Shifting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Parents by Bit Shifting",
  summary: "A cell's parent computed by hand: clear the last two curve bits and move the resolution tag up two places. The result, shown bit by bit, matches cellToParent.",
  section: "Technical Details",
  tags: ["cellToParent", "lonLatToCell", "cellToBoundary", "getResolution"],
  docs: ["repo/docs/technical/index-encoding.md", "repo/docs/technical/bit-tags.md", "repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
