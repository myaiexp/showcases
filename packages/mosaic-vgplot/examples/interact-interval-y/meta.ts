// mosaic-vgplot example: intervalY brush
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "intervalY brush",
  summary: "A vertical brush over weight, drawn on a scatter of height against weight. intervalY selects a range on the y field and the sex split below updates.",
  section: "Interactors",
  tags: ["intervalY", "Selection.crossfilter", "dot", "barX"],
  docs: ["repo/docs/api/vgplot/interactors.md", "repo/docs/api/core/selection.md", "repo/docs/api/vgplot/legends.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
