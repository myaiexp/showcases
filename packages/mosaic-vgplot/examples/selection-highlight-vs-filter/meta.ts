// mosaic-vgplot example: Highlight versus filterBy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Highlight versus filterBy",
  summary:
    "One brush, two ways to use a selection. The left scatterplot filters its query with filterBy and drops the other points. The right one keeps every point and dims them with highlight.",
  section: "Core: Selections",
  tags: ["filterBy", "highlight", "Selection.single", "intervalX"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/selection.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
