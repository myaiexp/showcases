// d3 example: Curve explorer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Curve explorer",
  summary: "Pick a curve factory, drag the control points, and see what line.curve draws between them. Cards slide the points by themselves and cycle through the curves.",
  section: "d3-shape",
  tags: ["line.curve","curveBasis","curveCardinal","curveCatmullRom","curveMonotoneX","curveNatural","curveStep","curveBumpX","curveLinear","drag"],
  docs: [
    "repo/docs/d3-shape/curve.md",
    "repo/docs/d3-shape/line.md",
    "repo/docs/d3-drag.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
