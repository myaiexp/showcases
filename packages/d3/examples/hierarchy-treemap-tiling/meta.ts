// d3 example: Treemap tiling methods
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Treemap tiling methods",
  summary: "treemap.tile chooses how rectangles are divided: treemapSquarify (with a ratio) aims for squares, treemapBinary balances a binary split, treemapSlice and treemapDice cut in one direction, treemapSliceDice alternates by depth, and treemapResquarify keeps the layout stable between updates. The same API index tiled six ways.",
  section: "d3-hierarchy",
  tags: ["treemap","treemap.tile","treemapSquarify","treemapSquarify.ratio","treemapBinary","treemapSlice","treemapDice","treemapSliceDice","treemapResquarify"],
  docs: ["repo/docs/d3-hierarchy/treemap.md","repo/docs/d3-hierarchy/hierarchy.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
