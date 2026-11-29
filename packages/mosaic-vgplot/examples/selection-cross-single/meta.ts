// mosaic-vgplot example: Cross-filtering with single
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cross-filtering with single",
  summary:
    "Selection.single({ cross: true }) keeps only the latest brush and skips it for the chart that drew it. Each histogram counts the penguins inside the other's brush.",
  section: "Core: Selections",
  tags: ["Selection.single", "cross", "filterBy", "intervalX"],
  docs: [
    "repo/docs/core/index.md",
    "repo/docs/api/core/selection.md",
    "repo/docs/api/vgplot/interactors.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
