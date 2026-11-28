// d3 example: interpolateTransformCss
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "interpolateTransformCss",
  summary: "interpolateTransformCss reads the matrix from CSS transform strings with units (px, deg) and interpolates the decomposed parts, applied here to an HTML card. Four tiles, one per lane, show the same t through different rotations: 20, 200 and -160 degrees all take the shortest turn.",
  section: "d3-interpolate",
  tags: ["interpolateTransformCss","interpolateTransformSvg"],
  docs: ["repo/docs/d3-interpolate/transform.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
