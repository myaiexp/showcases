// d3 example: Point scale: dot plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Point scale: dot plot",
  summary: "scalePoint is a band scale with zero bandwidth, which is what a dot plot of categories wants. Padding pushes the ends in and align slides the whole row, here under a ranked lollipop chart.",
  section: "d3-scale",
  tags: ["scalePoint","point.padding","point.align","point.step","point.range"],
  docs: [
    "repo/docs/d3-scale/point.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
