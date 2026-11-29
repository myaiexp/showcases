// charming example: scaleSqrt for circle area
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "scaleSqrt for circle area",
  summary:
    "Circle area grows with the square of the radius, so a linear radius exaggerates big values. cm.scaleSqrt applies a square root to the input first, which makes area proportional to the value. The same values are drawn as circles on two rows, one through scaleLinear and one through scaleSqrt, and the sqrt row reads honestly.",
  section: "Scale",
  tags: ["cm.scaleSqrt", "cm.scaleLinear", "radius"],
  docs: ["repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
