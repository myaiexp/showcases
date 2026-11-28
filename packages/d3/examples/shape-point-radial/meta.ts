// d3 example: pointRadial: a sunflower
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "pointRadial: a sunflower",
  summary: "d3.pointRadial turns an angle and radius into x and y. Placing each seed at the golden angle times its index, at radius proportional to the square root of the index, gives a sunflower head that slowly turns.",
  section: "d3-shape",
  tags: ["pointRadial","scaleSqrt","scaleSequential","symbol"],
  docs: [
    "repo/docs/d3-shape/radial-line.md",
    "repo/docs/d3-shape/radial-area.md",
    "repo/docs/d3-shape/symbol.md",
    "repo/docs/d3-scale/pow.md",
    "repo/docs/d3-scale/sequential.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
