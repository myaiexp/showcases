// mosaic-vgplot example: Delaunay mesh and links
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Delaunay mesh and links",
  summary: "delaunayMesh draws the triangulation of a point set and hull its convex outline. Every triangle edge is a delaunayLink between neighbours, which can be coloured by group.",
  section: "Marks",
  tags: ["delaunayMesh", "delaunayLink", "hull", "dot"],
  docs: ["repo/docs/api/vgplot/marks.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
