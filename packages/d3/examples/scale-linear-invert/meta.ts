// d3 example: Linear scale: invert the pointer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear scale: invert the pointer",
  summary: "A plotted curve where the pointer's pixel is turned back into a data value with linear.invert, which a crosshair and read-out then use. Cards drive it with a scripted pointer.",
  section: "d3-scale",
  tags: ["linear.invert","scaleLinear","d3.pointer","d3.bisector"],
  docs: [
    "repo/docs/d3-scale/linear.md",
    "repo/docs/d3-selection/events.md",
    "repo/docs/d3-array/bisect.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
