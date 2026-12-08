// pts example: Lloyd Relaxation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lloyd Relaxation',
  summary:
    'Voronoi cells from Delaunay.voronoi are shaded by Polygon.area while each site slides toward its cell\'s centroid. The areas even out and the readout shows their spread falling.',
  section: 'Create',
  tags: ['Delaunay.voronoi', 'Polygon.area', 'Geom.centroid', 'Geom.interpolate'],
  docs: ['repo/docs.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
