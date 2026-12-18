// pts example: Voronoi Garden
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voronoi Garden',
  summary:
    'Blue-noise sites from Create.sampling, plus the pointer as one more site, are triangulated by Create.delaunay and turned into Voronoi cells clipped to the canvas, every frame. Cells near the pointer glow in Oklch; the pointer’s own cell and its Delaunay neighbours are outlined.',
  section: 'Highlights',
  tags: ['Create.sampling', 'Create.delaunay', 'Delaunay.delaunay', 'Delaunay.voronoi', 'Delaunay.neighborPts', 'Color.oklch', 'Num.seed'],
  docs: ['repo/docs.md', 'repo/SKILL.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
