// mosaic-vgplot example: Window: lag and lead
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Window: lag and lead",
  summary:
    "lag reads the value from an earlier row and lead from a later one. Subtracting lag('Close') from Close gives each day's change, and an offset argument widens the gap.",
  section: "SQL: Window functions",
  tags: ["lag", "lead", "orderby", "sub", "ruleX"],
  docs: [
    "repo/docs/api/sql/window-functions.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
