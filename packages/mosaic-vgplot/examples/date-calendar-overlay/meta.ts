// mosaic-vgplot example: dateMonth, dateMonthDay and dateDay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "dateMonth, dateMonthDay and dateDay",
  summary:
    "dateMonth, dateMonthDay and dateDay map dates from different years onto one 2012 calendar while staying date-typed, so years can be overlaid or averaged. Three views of Seattle's weather use one each.",
  section: "SQL: Dates & data loading",
  tags: ["dateMonth", "dateMonthDay", "dateDay", "avg", "lineY", "barY"],
  docs: [
    "repo/docs/api/sql/date-functions.md",
    "repo/docs/api/sql/queries.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
