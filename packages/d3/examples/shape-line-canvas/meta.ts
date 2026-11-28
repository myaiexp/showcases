// d3 example: line with a canvas context
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "line with a canvas context",
  summary: "Give a line generator a canvas context and it draws to it directly instead of making an SVG path string. Several hundred noisy lines are redrawn each frame in additive colour, a load that is far smoother on canvas than as DOM paths.",
  section: "d3-shape",
  tags: ["line.context","line","line.curve","curveBasis","timer"],
  docs: [
    "repo/docs/d3-shape/line.md",
    "repo/docs/d3-shape/curve.md",
    "repo/docs/d3-timer.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
