// a5 example: Migrating v0 IDs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Migrating v0 IDs",
  summary: "A resolution-8 cell ID from the legacy v0 index, from the docs. Read as a v1 ID it lands a little off; migrate() gives the ID of the cell it meant. Paste another v0 hex ID to try it.",
  section: "Migration",
  tags: ["migrate", "hexToU64", "u64ToHex", "isValidCell", "cellToBoundary"],
  docs: ["repo/docs/api-reference/miscellaneous.md", "repo/docs/upgrade-guide.md", "repo/docs/api-reference/indexing.md", "repo/docs/api-reference/cell-info.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
