// d3 example: Ticks, tickArguments and tickValues
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ticks, tickArguments and tickValues",
  summary: "One scale, four ways to choose its ticks: axis.ticks(count), a count with a format specifier, tickArguments passed to scale.ticks, and explicit tickValues. A slider changes the target count; the scale's domain drifts.",
  section: "d3-axis",
  tags: ["axis.ticks","axis.tickArguments","axis.tickValues","axis.tickFormat","scale.ticks"],
  docs: ["repo/docs/d3-axis.md","repo/docs/d3-scale/linear.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
