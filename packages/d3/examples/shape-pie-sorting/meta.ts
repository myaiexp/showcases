// d3 example: Pie: sort, sortValues and value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pie: sort, sortValues and value",
  summary: "The same six items as three pies. pie.sort(null) keeps the input order, the default sortValues puts the largest first, and pie.sort with a comparator orders by name. Slice labels sit at arc.centroid.",
  section: "d3-shape",
  tags: ["pie","pie.sort","pie.sortValues","pie.value","arc.centroid","pie.padAngle"],
  docs: [
    "repo/docs/d3-shape/pie.md",
    "repo/docs/d3-shape/arc.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
