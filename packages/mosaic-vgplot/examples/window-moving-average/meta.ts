// mosaic-vgplot example: Window: moving averages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: moving averages",
  summary:
    "An aggregate becomes a window function once it has orderby and a rows frame. avg().orderby('Date').frame(frameRows([k, k])) averages k days either side of each trading day; frameRows([null, 0]) averages everything so far.",
  section: "SQL: Window functions",
  tags: ["avg", "orderby", "frameRows", "WindowNode", "lineY"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
    "repo/docs/api/sql/aggregate-functions.md",
    "repo/docs/sql/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
