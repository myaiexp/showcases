// d3 example: interpolate picks by type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "interpolate picks by type",
  summary: "d3.interpolate(a, b) looks at the type of b: numbers, colour strings, other strings, dates, arrays and plain objects each get their own interpolator, nested values included. Six rows are driven by one eased t, with interpolateNumber and interpolateRound side by side.",
  section: "d3-interpolate",
  tags: ["interpolate","interpolateNumber","interpolateRound","interpolateDate","interpolateArray","interpolateObject","interpolateString"],
  docs: ["repo/docs/d3-interpolate/value.md","repo/docs/d3-interpolate.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
