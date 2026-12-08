// a5 example: getResolution
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "getResolution",
  summary: "The compacted covering of a box near Paris mixes cells of several resolutions. getResolution tells each one apart: they are coloured and labelled by it, and counted in the readout.",
  section: "Hierarchy",
  tags: ["getResolution", "polygonToCells", "isCompactionMarker", "cellToBoundary"],
  docs: ["repo/docs/api-reference/hierarchy.md", "repo/docs/api-reference/compaction.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
