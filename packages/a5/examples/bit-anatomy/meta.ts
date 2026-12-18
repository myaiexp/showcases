// a5 example: Anatomy of a Cell ID
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Anatomy of a Cell ID",
  summary: "A point glides over the globe while its cell's 64-bit ID is drawn as a strip: quintant bits, curve bits, the resolution tag and the trailing zeros, decoded by hand beside the cell on the map.",
  section: "Highlights",
  tags: ["lonLatToCell", "getResolution", "cellToBoundary", "u64ToHex"],
  docs: ["repo/docs/technical/index-encoding.md", "repo/docs/technical/bit-tags.md", "repo/docs/api-reference/indexing.md", "repo/docs/api-reference/hierarchy.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
