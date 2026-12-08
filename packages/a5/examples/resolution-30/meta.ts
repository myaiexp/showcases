// a5 example: The Resolution 30 Trick
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The Resolution 30 Trick",
  summary:
    "The 60 quintants coloured by how a resolution-30 cell inside them is stored: low bit patterns 1, 100 and 10000, or a fall back to resolution 29 above quintant 41.",
  section: "Technical Details",
  tags: ["lonLatToCell", "getResolution", "getRes0Cells", "cellToChildren"],
  docs: ["repo/docs/technical/index-encoding.md", "repo/docs/technical/bit-tags.md", "repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
