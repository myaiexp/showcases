// d3 example: Styling the generated ticks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Styling the generated ticks",
  summary: "An axis is just a selection of g.tick elements. After axis(g), the example selects .domain, .tick line and .tick text to remove the baseline, stretch the ticks into dashed grid lines, and colour each label by its value.",
  section: "d3-axis",
  tags: ["axis","selection.select","selection.selectAll","selection.attr","axisLeft","scaleSequential"],
  docs: ["repo/docs/d3-axis.md","repo/docs/d3-selection/selecting.md","repo/docs/d3-selection/modifying.md","repo/docs/d3-scale/sequential.md","repo/docs/d3-scale-chromatic/sequential.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
