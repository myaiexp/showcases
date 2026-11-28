// d3 example: Formatting the labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Formatting the labels",
  summary: "axis.tickFormat with d3-format specifiers (currency, SI prefixes, percent, scientific, binary-like grouping) on the same scale, and a custom function that prints the tick's index. The domain swings between magnitudes so each format shows its reach.",
  section: "d3-axis",
  tags: ["axis.tickFormat","d3.format","axis.ticks","scaleLinear"],
  docs: ["repo/docs/d3-axis.md","repo/docs/d3-format.md","repo/docs/d3-scale/linear.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
