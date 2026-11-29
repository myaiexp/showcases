// mosaic-vgplot example: Aggregates: corr and regression
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates: corr and regression",
  summary:
    "corr, covarPop and the regr* family fit a line per species inside DuckDB. The last view draws each fitted line, built from regrSlope and regrIntercept at the ends of the data, over the points.",
  section: "SQL: Aggregates",
  tags: ["corr", "covarPop", "regrSlope", "regrIntercept", "regrR2", "regrCount", "regrAvgX", "unionAll"],
  docs: [
    "repo/docs/api/sql/aggregate-functions.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
