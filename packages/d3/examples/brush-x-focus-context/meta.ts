// d3 example: brushX: focus and context
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "brushX: focus and context",
  summary: "The classic overview and detail pair. A one-dimensional brushX on the small area chart sets the x domain of the large one, so the brush is the zoom window. In a card the window slides over the series by brush.move.",
  section: "d3-brush",
  tags: ["brushX","brush.move","brush.on","brushSelection","scaleTime","area"],
  docs: [
    "repo/docs/d3-brush.md",
    "repo/docs/d3-shape/area.md",
    "repo/docs/d3-scale/time.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
