// mosaic-vgplot example: A nested dashboard
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A nested dashboard",
  summary:
    "hconcat and vconcat nest. A column of controls and a scatterplot sit beside a column of two cross-filtered histograms, all on one crossfilter selection.",
  section: "Layout",
  tags: ["hconcat", "vconcat", "vspace", "hspace", "Selection.crossfilter", "menu", "intervalX"],
  docs: [
    "repo/docs/api/vgplot/layout.md",
    "repo/docs/inputs/index.md",
    "repo/docs/api/core/selection.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
