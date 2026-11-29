// mosaic-vgplot example: Aggregates: argmax and argmin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Aggregates: argmax and argmin",
  summary:
    "argmax(arg, value) returns the arg of the row where value is largest, argmin the row where it is smallest. Per sport, it names the tallest and shortest athlete, and the most decorated.",
  section: "SQL: Aggregates",
  tags: ["argmax", "argmin", "max", "min", "groupby"],
  docs: [
    "repo/docs/api/sql/aggregate-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
