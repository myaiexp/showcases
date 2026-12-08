// tegaki example: offsetPath, inkEdge and clearance: Order Arrows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "offsetPath, inkEdge and clearance: Order Arrows",
  summary:
    "Stroke-order arrows run beside the first part of each stroke on whichever side is clear of the glyph's other strokes. offsetPath makes the parallel path, inkEdge keeps a gap from the ink's edge and clearance picks the clearer side; sliders set the gap and the arrow length.",
  section: "Helpers",
  tags: ["offsetPath","inkEdge","clearance","StrokePath.slice","underlay"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
