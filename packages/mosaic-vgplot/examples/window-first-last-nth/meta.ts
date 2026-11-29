// mosaic-vgplot example: Window: first_value, last_value, nth_value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: first_value, last_value, nth_value",
  summary:
    "first_value, last_value and nth_value read a row from the window frame. Dividing each close by first_value of its symbol rebases every stock to 1, and a table compares the first, tenth and last close.",
  section: "SQL: Window functions",
  tags: ["first_value", "last_value", "nth_value", "partitionby", "orderby", "frameRows", "lineY"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
