// d3 example: Step and bump curves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Step and bump curves",
  summary: "The step family on the same data: curveStep changes in the middle of each interval, curveStepBefore and curveStepAfter at its edges, and curveBumpX and curveBumpY round the corners into S-curves. Each is filled to show what an area built on it covers.",
  section: "d3-shape",
  tags: ["curveStep","curveStepBefore","curveStepAfter","curveBumpX","curveBumpY","area.curve","line.curve"],
  docs: [
    "repo/docs/d3-shape/curve.md",
    "repo/docs/d3-shape/area.md",
    "repo/docs/d3-shape/line.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
