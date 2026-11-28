// d3 example: A time axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A time axis",
  summary: "axisBottom over a scaleUtc that zooms from ten years to ten days. D3 picks the tick interval for each span and formats the labels with a multi-scale time format, so the axis stays readable at every zoom.",
  section: "d3-axis",
  tags: ["axisBottom","scaleUtc","axis.ticks","axis.tickFormat","utcMonth","utcDay"],
  docs: ["repo/docs/d3-axis.md","repo/docs/d3-scale/time.md","repo/docs/d3-time.md","repo/docs/d3-time-format.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
