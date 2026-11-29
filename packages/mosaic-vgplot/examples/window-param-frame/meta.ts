// mosaic-vgplot example: Window: a Param as the frame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: a Param as the frame",
  summary:
    "A window frame accepts a Param, so the size of a moving average becomes a slider. Each stock's closing price is smoothed over a window of the Param's width, straight inside the mark's query.",
  section: "SQL: Window functions",
  tags: ["avg", "partitionby", "orderby", "frameRows", "Param.array", "lineY"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
    "repo/docs/api/sql/aggregate-functions.md",
    "repo/docs/api/core/param.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
