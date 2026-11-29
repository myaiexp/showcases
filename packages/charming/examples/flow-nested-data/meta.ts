// charming example: Data functions for nested groups
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Data functions for nested groups",
  summary:
    "After a group is appended, the flow holds one group per datum, so the next data call takes a function that returns each group's children. Here every row of a matrix becomes a translated group, and data(row => row) hangs one circle per cell inside it. Cells flip on a timer and the same flow redraws.",
  section: "Flow",
  tags: ["flow.data", "cm.group", "nested data", "flow.append"],
  docs: ["repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
