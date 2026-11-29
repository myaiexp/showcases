// mosaic-vgplot example: Empty selection selects nothing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Empty selection selects nothing",
  summary:
    "With empty: true, a selection that holds no clauses selects no records. The lower histogram stays blank until you brush the upper one.",
  section: "Core: Selections",
  tags: ["Selection.intersect", "empty", "filterBy", "intervalX"],
  docs: [
    "repo/docs/api/core/selection.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
