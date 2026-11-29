// mosaic-vgplot example: Including upstream selections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Including upstream selections",
  summary:
    "A selection can include the clauses of other selections. A menu fills one, a brush fills another, and a third selection that includes both filters the scatterplot.",
  section: "Core: Selections",
  tags: ["Selection.intersect", "include", "menu", "intervalX", "filterBy"],
  docs: [
    "repo/docs/api/core/selection.md",
    "repo/docs/api/inputs/menu.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
