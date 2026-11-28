// d3 example: Colour spaces side by side
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Colour spaces side by side",
  summary: "The same two colours blended in RGB, HSL, Lab and HCL, plus the long-way-round variants interpolateHslLong and interpolateHclLong. Hue spaces travel round the wheel; Lab and RGB cut straight through, and the output shows where each one goes grey.",
  section: "d3-interpolate",
  tags: ["interpolateRgb","interpolateHsl","interpolateHslLong","interpolateLab","interpolateHcl","interpolateHclLong","interpolateHue"],
  docs: ["repo/docs/d3-interpolate/color.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
