// d3 example: Stack: offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stack: offset",
  summary: "The same stacked revenue, re-offset. None sits on zero, expand normalises every year to 100 percent, silhouette centres the stack on the axis, and wiggle minimises the layers' slopes. The y scale is re-fitted each time from the stack's own extent.",
  section: "d3-shape",
  tags: ["stack.offset","stackOffsetNone","stackOffsetExpand","stackOffsetSilhouette","stackOffsetWiggle","stackOffsetDiverging","stack"],
  docs: [
    "repo/docs/d3-shape/stack.md",
    "repo/docs/d3-shape/area.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
