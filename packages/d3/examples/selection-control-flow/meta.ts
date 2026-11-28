// d3 example: Control flow: each, call, filter, merge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Control flow: each, call, filter, merge",
  summary: "A bar chart steered by the control-flow methods. filter picks the bars above the mean, each runs code per node, call applies a reusable styling function, and merge joins entering and updating bars so one block styles them. size and empty are read out.",
  section: "d3-selection",
  tags: ["selection.each","selection.call","selection.filter","selection.merge","selection.size","selection.empty","selection.data"],
  docs: [
    "repo/docs/d3-selection/control-flow.md",
    "repo/docs/d3-selection/joining.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
