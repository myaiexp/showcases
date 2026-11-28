// d3 example: Tick padding and offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tick padding and offset",
  summary: "axis.tickPadding moves the labels away from the ticks; axis.offset shifts the whole axis by sub-pixels, which is what makes 1px ticks crisp or blurry. A lens magnifies the difference.",
  section: "d3-axis",
  tags: ["axis.tickPadding","axis.offset","axisBottom"],
  docs: ["repo/docs/d3-axis.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
