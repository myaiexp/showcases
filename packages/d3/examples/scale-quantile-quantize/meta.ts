// d3 example: Quantile against quantize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Quantile against quantize",
  summary: "Skewed data cut into five colours two ways. scaleQuantize splits the extent into equal widths, so crowded values share a class. scaleQuantile splits the sorted values into equal counts, so every class holds the same number of dots.",
  section: "d3-scale",
  tags: ["scaleQuantile","scaleQuantize","quantile.quantiles","quantize.thresholds","quantile.invertExtent","quantize.invertExtent"],
  docs: [
    "repo/docs/d3-scale/quantile.md",
    "repo/docs/d3-scale/quantize.md",
    "repo/docs/d3-scale-chromatic/sequential.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
