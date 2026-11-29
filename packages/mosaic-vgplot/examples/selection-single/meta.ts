// mosaic-vgplot example: Single resolution
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Single resolution",
  summary:
    "Selection.single keeps only the most recent clause. Brushing the second histogram replaces the first brush's filter instead of adding to it.",
  section: "Core: Selections",
  tags: ["Selection.single", "intervalX", "highlight", "selection.clauses"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/selection.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
