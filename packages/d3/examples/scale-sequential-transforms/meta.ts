// d3 example: Sequential scale: log, sqrt and quantile
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sequential scale: log, sqrt and quantile",
  summary: "A heavy-tailed field coloured four ways. Linear drowns the detail under a few hot cells, while sqrt, log and scaleSequentialQuantile (rank-based) spread the colours across the data.",
  section: "d3-scale",
  tags: ["scaleSequential","scaleSequentialLog","scaleSequentialSqrt","scaleSequentialQuantile"],
  docs: [
    "repo/docs/d3-scale/sequential.md",
    "repo/docs/d3-scale-chromatic/sequential.md",
    "repo/docs/d3-random.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
