// d3 example: An axis that follows its scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "An axis that follows its scale",
  summary: "Scatter points and a bottom and left axis. Every second the scale domains change; the axes are called inside a transition, so ticks enter, move and exit in step with the points.",
  section: "d3-axis",
  tags: ["axis.scale","selection.transition","scaleLinear","selection.join","transition.call"],
  docs: ["repo/docs/d3-axis.md","repo/docs/d3-transition.md","repo/docs/d3-selection/joining.md","repo/docs/d3-scale/linear.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
