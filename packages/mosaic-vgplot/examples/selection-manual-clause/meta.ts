// mosaic-vgplot example: Publishing a clause by hand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Publishing a clause by hand",
  summary:
    "selection.update takes a clause: a source, its clients, a SQL predicate and a value. Here code, not a brush, publishes isBetween clauses, and activate fires first, as an interactor's hover would.",
  section: "Core: Selections",
  tags: ["selection.update", "selection.activate", "clause", "isBetween", "addEventListener"],
  docs: [
    "repo/docs/api/core/selection.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
