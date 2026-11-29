// mosaic-vgplot example: epoch_ms turns dates into numbers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "epoch_ms turns dates into numbers",
  summary:
    "epoch_ms maps a date to milliseconds since 1970. Differences of those numbers, taken with lag, give the gap between consecutive trading days in hours.",
  section: "SQL: Dates & data loading",
  tags: ["epoch_ms", "lag", "sub", "div", "orderby"],
  docs: [
    "repo/docs/api/sql/date-functions.md",
    "repo/docs/api/sql/window-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
