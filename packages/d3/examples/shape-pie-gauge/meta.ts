// d3 example: Pie: startAngle and endAngle for a gauge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pie: startAngle and endAngle for a gauge",
  summary: "Restricting pie.startAngle and pie.endAngle to the upper half turns a pie into a gauge. Two values, the reading and the remainder, are laid across the half circle, with a needle at the reading's angle.",
  section: "d3-shape",
  tags: ["pie.startAngle","pie.endAngle","pie.padAngle","pie","arc.cornerRadius"],
  docs: [
    "repo/docs/d3-shape/pie.md",
    "repo/docs/d3-shape/arc.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
