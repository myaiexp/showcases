// charming example: scaleLinear: extrapolation and unknown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "scaleLinear: extrapolation and unknown",
  summary:
    "A scale is just a function. cm.scaleLinear maps a domain to a range and keeps going past the ends, so inputs outside the domain land outside the range; null and NaN return the unknown option instead. Probe values from below, inside and above the domain are drawn at the scale's output, with a pair of unknowns parked in their own slot.",
  section: "Scale",
  tags: ["cm.scaleLinear", "unknown", "extrapolation", "domain", "range"],
  docs: ["repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
