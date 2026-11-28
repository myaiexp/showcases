// d3 example: Four orientations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Four orientations",
  summary: "axisTop, axisRight, axisBottom and axisLeft around one plot area. The scales' domains keep changing and each axis redraws in a transition, ticks sliding to their new places.",
  section: "d3-axis",
  tags: ["axisTop","axisRight","axisBottom","axisLeft","axis.scale","scaleLinear","selection.transition"],
  docs: ["repo/docs/d3-axis.md","repo/docs/d3-scale/linear.md","repo/docs/d3-transition.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
