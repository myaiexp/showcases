// d3 example: Power scale: exponent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Power scale: exponent",
  summary: "scalePow raises its input to an exponent before mapping: below 1 it lifts small values, above 1 it suppresses them, and 1 is linear. A fan of curves plus a bead per curve riding the same input.",
  section: "d3-scale",
  tags: ["scalePow","pow.exponent","scaleLinear"],
  docs: [
    "repo/docs/d3-scale/pow.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
