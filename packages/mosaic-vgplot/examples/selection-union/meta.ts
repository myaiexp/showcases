// mosaic-vgplot example: Union resolution
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Union resolution",
  summary:
    "Selection.union combines clauses with OR. A penguin is highlighted if it falls inside any one of the brushes.",
  section: "Core: Selections",
  tags: ["Selection.union", "intervalX", "highlight", "selection.clauses"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/selection.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
