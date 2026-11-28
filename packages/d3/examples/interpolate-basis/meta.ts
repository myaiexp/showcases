// d3 example: B-splines from interpolateBasis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "B-splines from interpolateBasis",
  summary: "interpolateBasis builds a uniform cubic B-spline through a list of numbers and interpolateBasisClosed closes it into a loop. Applied separately to the x and y of a handful of control points it draws a smooth curve that stays near, not on, the points. Drag a point in the full view.",
  section: "d3-interpolate",
  tags: ["interpolateBasis","interpolateBasisClosed","drag","piecewise"],
  docs: ["repo/docs/d3-interpolate/value.md","repo/docs/d3-drag.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
