// d3 example: brush: filtering a scatter plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "brush: filtering a scatter plot",
  summary: "A two-dimensional brush over 400 points. Dragging, resizing or moving the selection lights up the points inside it and counts them, using the extent that brushSelection reports. Cards drive the brush with brush.move.",
  section: "d3-brush",
  tags: ["brush","brush.on","brush.move","brushSelection","brush.extent"],
  docs: [
    "repo/docs/d3-brush.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
