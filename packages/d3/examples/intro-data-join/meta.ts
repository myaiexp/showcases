// d3 example: Data in, elements out
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Data in, elements out",
  summary: "What D3 is for: a selection joins an array to SVG rectangles, and selection.join creates, updates and removes bars as the data changes. Every second a new array arrives and the bars slide to match.",
  section: "Introduction",
  tags: ["selection.data","selection.join","selection.transition","scaleBand","scaleLinear","axisBottom"],
  docs: ["repo/docs/what-is-d3.md","repo/docs/d3-selection/joining.md","repo/docs/d3-transition.md","repo/docs/d3-scale/band.md","repo/docs/d3-axis.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
