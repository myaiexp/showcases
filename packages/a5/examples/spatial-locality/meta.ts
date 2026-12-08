// a5 example: Nearby Places, Nearby IDs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Nearby Places, Nearby IDs",
  summary: "A point glides over the map with rings of points around it. Cells are coloured by how many leading bits their ID shares with the point's own cell: close places share long prefixes, so they sort next to each other.",
  section: "Technical Details",
  tags: ["lonLatToCell", "cellToBoundary", "cellEdgeLengthAvg"],
  docs: ["repo/docs/technical/index-encoding.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
