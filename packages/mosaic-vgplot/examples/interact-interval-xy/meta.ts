// mosaic-vgplot example: intervalXY brush
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "intervalXY brush",
  summary: "A 2D brush over bill length and depth. intervalXY produces one predicate over both fields, so the flipper-length histogram counts only the penguins in the box.",
  section: "Interactors",
  tags: ["intervalXY", "Selection.crossfilter", "xfield", "yfield", "rectY"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
