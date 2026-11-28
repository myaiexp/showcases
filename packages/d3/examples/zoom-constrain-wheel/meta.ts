// d3 example: zoom.constrain, wheelDelta and filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "zoom.constrain, wheelDelta and filter",
  summary: "Three hooks that change how a zoom behaves. constrain here snaps the panning to a 40-pixel grid, wheelDelta makes the wheel twice as sensitive (or half), and filter lets wheel zoom through only while Shift is held, so page scroll still works.",
  section: "d3-zoom",
  tags: ["zoom.constrain","zoom.wheelDelta","zoom.filter","zoom.touchable","zoom.scaleExtent","zoom.on"],
  docs: [
    "repo/docs/d3-zoom.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
