// d3 example: Area: y0, y1 and a confidence band
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Area: y0, y1 and a confidence band",
  summary: "area with a different y0 and y1 per point draws a band between two curves, here a mean plus and minus one standard deviation, with the mean drawn on top by line. Two bands of different widths overlap for the inner and outer range.",
  section: "d3-shape",
  tags: ["area","area.x","area.y0","area.y1","area.curve","line"],
  docs: [
    "repo/docs/d3-shape/area.md",
    "repo/docs/d3-shape/line.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
