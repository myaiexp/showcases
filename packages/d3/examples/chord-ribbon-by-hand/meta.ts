// d3 example: A ribbon between two arcs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A ribbon between two arcs",
  summary: "d3.ribbon without a chord layout: two plain objects with startAngle, endAngle and radius. Two sliding arcs, sourceRadius and targetRadius, and padAngle show how the generator joins them; the angles are animated by a timer.",
  section: "d3-chord",
  tags: ["ribbon","ribbon.source","ribbon.target","ribbon.sourceRadius","ribbon.targetRadius","ribbon.startAngle","ribbon.endAngle","ribbon.padAngle"],
  docs: ["repo/docs/d3-chord/ribbon.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
