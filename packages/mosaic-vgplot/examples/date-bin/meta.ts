// mosaic-vgplot example: dateBin groups dates into intervals
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "dateBin groups dates into intervals",
  summary:
    "dateBin(column, unit, steps) rounds each date down to the start of its interval. Averaging temperatures per week, month or three-month bin shows how the interval trades noise for detail.",
  section: "SQL: Dates & data loading",
  tags: ["dateBin", "avg", "groupby", "lineY", "interval"],
  docs: [
    "repo/docs/api/sql/date-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
