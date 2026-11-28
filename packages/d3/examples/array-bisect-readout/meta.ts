// d3 example: bisector: a hover readout on a line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "bisector: a hover readout on a line",
  summary: "d3.bisector(accessor).center finds the sorted datum nearest a date in O(log n), which is what a chart's hover readout needs. The pointer's x is inverted to a date and bisected into a 365-day random walk; a dot and a label follow the nearest day. The left and right variants are compared in the text. Cards move a ghost pointer.",
  section: "d3-array",
  tags: ["bisector","bisector.center","bisector.left","bisector.right","bisect","scaleUtc","line"],
  docs: ["repo/docs/d3-array/bisect.md","repo/docs/d3-scale/time.md","repo/docs/d3-shape/line.md","repo/docs/d3-time-format.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
