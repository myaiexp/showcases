// d3 example: Square-root scale: circle area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Square-root scale: circle area",
  summary: "Area grows with the square of the radius, so a radius must come from scaleSqrt to make circle area proportional to the value. The same values drawn with a linear radius exaggerate the big ones.",
  section: "d3-scale",
  tags: ["scaleSqrt","scalePow","pow.exponent","scaleLinear"],
  docs: [
    "repo/docs/d3-scale/pow.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
