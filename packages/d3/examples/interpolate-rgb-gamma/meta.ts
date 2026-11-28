// d3 example: RGB gamma and RGB B-splines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "RGB gamma and RGB B-splines",
  summary: "interpolateRgb blends channel by channel; interpolateRgb.gamma(γ) bends the blend so the middle gets lighter or darker and fixes the muddy midpoint between complementary colours. interpolateRgbBasis and interpolateRgbBasisClosed run a spline through three or more colours.",
  section: "d3-interpolate",
  tags: ["interpolateRgb","interpolateRgb.gamma","interpolateRgbBasis","interpolateRgbBasisClosed"],
  docs: ["repo/docs/d3-interpolate/color.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
