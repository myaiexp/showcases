// d3 example: Linear scale: polylinear domains
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear scale: polylinear domains",
  summary: "A domain and range with more than two values make a piecewise scale: each segment maps linearly on its own. The curve and the colour ramp both bend at the stops, which sway on a timer.",
  section: "d3-scale",
  tags: ["scaleLinear","linear.domain","linear.range","linear.interpolate"],
  docs: [
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
