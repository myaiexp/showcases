// d3 example: curveMonotone against overshooting splines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "curveMonotone against overshooting splines",
  summary: "Data that levels off between steps. Basis, natural and cardinal splines overshoot the flat stretches, dipping below the values or rising above them, while curveMonotoneX never leaves the range of neighbouring points.",
  section: "d3-shape",
  tags: ["curveMonotoneX","curveMonotoneY","curveNatural","curveCardinal","curveCatmullRom","line.curve"],
  docs: [
    "repo/docs/d3-shape/curve.md",
    "repo/docs/d3-shape/line.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
