// a5 example: Hex IDs for JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Hex IDs for JSON",
  summary: "Cell IDs are bigints and JSON cannot hold them. u64ToHex makes a string that survives JSON.stringify, and hexToU64 reads it back; paste any hex ID to draw its cell, with isValidCell as the gate.",
  section: "Indexing",
  tags: ["u64ToHex", "hexToU64", "isValidCell", "lonLatToCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/indexing.md", "repo/docs/api-reference/cell-info.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
