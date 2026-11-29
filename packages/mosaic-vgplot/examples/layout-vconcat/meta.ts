// mosaic-vgplot example: vconcat stacks views in a column
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "vconcat stacks views in a column",
  summary:
    "vconcat places plots and inputs one under another. A menu, a histogram and a scatterplot stack in a column and stay linked through one Selection.",
  section: "Layout",
  tags: ["vconcat", "menu", "plot", "Selection.single", "filterBy"],
  docs: [
    "repo/docs/api/vgplot/layout.md",
    "repo/docs/inputs/index.md",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
