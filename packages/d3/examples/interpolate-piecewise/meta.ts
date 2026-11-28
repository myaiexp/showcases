// d3 example: piecewise: many stops, one interpolator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "piecewise: many stops, one interpolator",
  summary: "piecewise(interpolate, values) chains an interpolator through a list of values: the same call makes a piecewise-linear number path, a multi-stop colour ramp, and a tour through a list of positions. One t slides along all three at once.",
  section: "d3-interpolate",
  tags: ["piecewise","interpolateNumber","interpolateHcl","interpolateArray"],
  docs: ["repo/docs/d3-interpolate/value.md","repo/docs/d3-interpolate/color.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
