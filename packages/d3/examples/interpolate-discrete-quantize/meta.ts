// d3 example: Discrete steps and quantize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Discrete steps and quantize",
  summary: "interpolateDiscrete turns a list of values into a step function of t. quantize(interpolator, n) samples any interpolator at n evenly spaced points: here it cuts the viridis ramp into palettes of growing size, and interpolateDiscrete cycles the labels.",
  section: "d3-interpolate",
  tags: ["interpolateDiscrete","quantize","interpolateViridis","interpolateRainbow","interpolateCool"],
  docs: ["repo/docs/d3-interpolate/value.md","repo/docs/d3-scale-chromatic/sequential.md","repo/docs/d3-scale-chromatic/cyclical.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
