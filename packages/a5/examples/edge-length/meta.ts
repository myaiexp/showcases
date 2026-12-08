// a5 example: Average Edge Length
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Average Edge Length",
  summary:
    "One cell with each of its five edges measured between its vertices and coloured by how far it is from cellEdgeLengthAvg, in places around the world.",
  section: "Cell Info",
  tags: ["cellEdgeLengthAvg", "cellToBoundary"],
  docs: ["repo/docs/api-reference/cell-info.md", "repo/docs/api-reference/indexing.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
