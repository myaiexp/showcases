// d3 example: A blank chart, step by step
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A blank chart, step by step",
  summary: "The getting-started chart assembled in order: a time scale and a linear scale, the bottom axis, the left axis. Each step is added to the SVG in turn, and the caption names the D3 call that made it.",
  section: "Introduction",
  tags: ["scaleUtc","scaleLinear","axisBottom","axisLeft","d3.create","selection.append"],
  docs: ["repo/docs/getting-started.md","repo/docs/what-is-d3.md","repo/docs/d3-scale/time.md","repo/docs/d3-scale/linear.md","repo/docs/d3-axis.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
