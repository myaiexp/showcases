// a5 example: Cell Area by Resolution
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cell Area by Resolution",
  summary:
    "A cell at each resolution on a map zoomed to fit it, with its cellArea set against a country, a city, a pitch, a room and a fingernail.",
  section: "Cell Info",
  tags: ["cellArea", "cellEdgeLengthAvg", "cellToBoundary"],
  docs: ["repo/docs/api-reference/cell-info.md", "repo/docs/technical/index-encoding.md"],
  provenance: 'pure',
  added: '2026-12-08',
});
