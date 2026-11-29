// mosaic-vgplot example: Aggregates: summary statistics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates: summary statistics",
  summary:
    "min, quantile, median, avg, mode, geomean, stddev, variance, mad, skewness, kurtosis and entropy computed per species. Four queries group the aggregates by what they describe.",
  section: "SQL: Aggregates",
  tags: ["min", "max", "quantile", "median", "avg", "mode", "geomean", "stddev", "stddevPop", "variance", "varPop", "mad", "skewness", "kurtosis", "entropy"],
  docs: [
    "repo/docs/api/sql/aggregate-functions.md",
    "repo/docs/sql/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
