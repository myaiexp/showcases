// d3 example: Sequential scale: interpolator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sequential scale: interpolator",
  summary: "The volcano's heights through scaleSequential with a swappable interpolator. The scale maps the data extent onto [0, 1] and the interpolator decides every colour.",
  section: "d3-scale",
  tags: ["scaleSequential","sequential.interpolator","sequential.domain","interpolateViridis","interpolateTurbo","interpolateInferno"],
  docs: [
    "repo/docs/d3-scale/sequential.md",
    "repo/docs/d3-scale/linear.md",
    "repo/docs/d3-scale-chromatic/sequential.md",
    "repo/docs/d3-scale-chromatic/cyclical.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
