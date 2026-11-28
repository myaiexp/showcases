// d3 example: Stack: a streamgraph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stack: a streamgraph",
  summary: "A streamgraph is a stack with stackOffsetWiggle and stackOffsetInsideOut ordering: the baseline wiggles so layers keep a flat silhouette, and the widest layers sit in the middle. Twenty bumps are regrown every few seconds and the shapes morph.",
  section: "d3-shape",
  tags: ["stack","stack.offset","stack.order","stackOffsetWiggle","stackOrderInsideOut","area.curve","curveBasis"],
  docs: [
    "repo/docs/d3-shape/stack.md",
    "repo/docs/d3-shape/area.md",
    "repo/docs/d3-shape/curve.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
