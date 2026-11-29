// mosaic-vgplot example: voronoi cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "voronoi cells",
  summary: "Penguin measurements partitioned into Voronoi cells, one per point, coloured by species. The partition is computed in the browser from the queried x and y values.",
  section: "Marks",
  tags: ["voronoi", "voronoiMesh", "dot"],
  docs: ["repo/docs/api/vgplot/marks.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
