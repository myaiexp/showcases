// d3 example: Linear scale: unknown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear scale: unknown",
  summary: "Missing and malformed numbers have to land somewhere. scale.unknown sets the output for NaN, null and undefined, here a grey hatch in a bar chart whose data keeps changing.",
  section: "d3-scale",
  tags: ["linear.unknown","scaleLinear","scaleBand"],
  docs: [
    "repo/docs/d3-scale/linear.md",
    "repo/docs/d3-scale/band.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
