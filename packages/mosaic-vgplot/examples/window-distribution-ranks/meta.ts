// mosaic-vgplot example: Window: percent_rank, cume_dist, ntile
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: percent_rank, cume_dist, ntile",
  summary:
    "percent_rank, cume_dist and ntile place each row within the distribution. Here they are computed over penguin body mass, and ntile also runs per species.",
  section: "SQL: Window functions",
  tags: ["percent_rank", "cume_dist", "ntile", "partitionby", "orderby"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
