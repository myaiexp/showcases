// d3 example: interpolateZoom flies between views
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "interpolateZoom flies between views",
  summary: "interpolateZoom(a, b) plans a smooth zoom-out-and-in path between two views [cx, cy, width] (van Wijk and Nuij) and reports its duration. The ship flies a chain of places on a procedural star field, its time set by interpolateZoom's duration, with rho changing the curve.",
  section: "d3-interpolate",
  tags: ["interpolateZoom","interpolateZoom.rho","interpolateZoom.duration"],
  docs: ["repo/docs/d3-interpolate/zoom.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
