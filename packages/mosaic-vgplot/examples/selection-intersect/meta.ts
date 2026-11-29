// mosaic-vgplot example: Intersect resolution
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Intersect resolution",
  summary:
    "Selection.intersect combines clauses with AND. Only penguins inside every brush stay highlighted.",
  section: "Core: Selections",
  tags: ["Selection.intersect", "intervalX", "highlight", "selection.clauses"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/selection.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
