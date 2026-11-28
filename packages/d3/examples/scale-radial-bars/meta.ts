// d3 example: Radial scale: circular bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Radial scale: circular bar chart",
  summary: "scaleRadial squares its range, so the area of a ring segment stays proportional to its value, which a linear radius would distort. The same bars are drawn with scaleLinear in the toggle for comparison.",
  section: "d3-scale",
  tags: ["scaleRadial","scaleBand","scaleLinear","arc"],
  docs: [
    "repo/docs/d3-scale/linear.md",
    "repo/docs/d3-scale/band.md",
    "repo/docs/d3-shape/arc.md",
    "repo/docs/d3-scale-chromatic/cyclical.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
