// mosaic-vgplot example: Aggregates: quantile bands with params
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates: quantile bands with params",
  summary:
    "An areaY mark's y1 and y2 are quantile aggregates of daily temperatures, grouped by calendar month. The band is the median plus or minus a Param, so a slider narrows or widens it.",
  section: "SQL: Aggregates",
  tags: ["quantile", "median", "dateMonth", "areaY", "lineY", "Param.value"],
  docs: [
    "repo/docs/api/sql/aggregate-functions.md",
    "repo/docs/api/sql/date-functions.md",
    "repo/docs/core/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
