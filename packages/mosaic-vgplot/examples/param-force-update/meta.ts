// mosaic-vgplot example: Forcing a Param to emit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Forcing a Param to emit",
  summary:
    "A Param emits a value event only when the value changes. update(value, { force: true }) emits anyway, which two counters make visible.",
  section: "Core: Params",
  tags: ["param.update", "force", "addEventListener", "removeEventListener"],
  docs: [
    "repo/docs/api/core/param.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
