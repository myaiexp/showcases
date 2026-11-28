// d3 example: Arc: radii, angles and centroid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Arc: radii, angles and centroid",
  summary: "One arc generator driven by its four numbers: innerRadius, outerRadius, startAngle, endAngle. The dashed circles are the radii, the dot is arc.centroid, and the angles are measured clockwise from twelve o'clock.",
  section: "d3-shape",
  tags: ["arc","arc.innerRadius","arc.outerRadius","arc.startAngle","arc.endAngle","arc.centroid"],
  docs: [
    "repo/docs/d3-shape/arc.md",
    "repo/docs/d3-shape.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
