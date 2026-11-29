// mosaic-vgplot example: Window: cumulative sums per year
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: cumulative sums per year",
  summary:
    "sum().partitionby(year).orderby(date).frame(frameRows([null, 0])) restarts the running total each year. Daily Seattle precipitation becomes four cumulative curves laid over the same calendar with dateMonthDay.",
  section: "SQL: Window functions",
  tags: ["sum", "max", "partitionby", "orderby", "frameRows", "dateMonthDay", "lineY"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
    "repo/docs/api/sql/date-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
