// d3 example: brush.move: snapping to bands
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "brush.move: snapping to bands",
  summary: "A brushX over a band scale has no idea the bars are discrete, so on end the selection is snapped to whole band edges with brush.move. The listener tells user-driven end events from programmatic ones by looking at event.sourceEvent.",
  section: "d3-brush",
  tags: ["brushX","brush.move","brush.on","scaleBand","brushSelection"],
  docs: [
    "repo/docs/d3-brush.md",
    "repo/docs/d3-scale/band.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
