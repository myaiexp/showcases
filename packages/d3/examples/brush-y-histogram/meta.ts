// d3 example: brushY: a value range on a histogram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "brushY: a value range on a histogram",
  summary: "A vertical brushY beside a histogram of 2,000 samples. The selected value range recolours its bins and updates the count, mean and share of the data inside it, a quick way to ask how much lies between two values.",
  section: "d3-brush",
  tags: ["brushY","brush.on","brush.move","brushSelection","bin","scaleLinear"],
  docs: [
    "repo/docs/d3-brush.md",
    "repo/docs/d3-array/bin.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
