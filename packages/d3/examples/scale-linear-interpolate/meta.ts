// d3 example: Linear scale: interpolate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear scale: interpolate",
  summary: "One two-colour range run through different interpolators, each a strip of 80 samples. RGB goes muddy through the middle where Lab, HCL and cubehelix keep their lightness, and gamma changes the mix again.",
  section: "d3-scale",
  tags: ["linear.interpolate","scaleLinear","interpolateRgb","interpolateHsl","interpolateLab","interpolateHcl","interpolateCubehelix","interpolateRgb.gamma"],
  docs: [
    "repo/docs/d3-scale/linear.md",
    "repo/docs/d3-interpolate/color.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
