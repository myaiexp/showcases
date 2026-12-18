// d3 example: Voronoi cells that settle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voronoi cells that settle',
  summary:
    'Random seeds relax into an even honeycomb by Lloyd’s algorithm: each frame moves every point toward its cell’s polygonCentroid, writes it into delaunay.points and calls update. One white seed follows the pointer (or a figure eight in the card) and the cells part around it.',
  section: 'Highlights',
  tags: ['Delaunay.from', 'delaunay.points', 'delaunay.update', 'delaunay.voronoi', 'voronoi.cellPolygon', 'voronoi.update', 'voronoi.renderCell', 'voronoi.render', 'delaunay.renderPoints', 'polygonCentroid', 'randomLcg', 'interpolateSinebow'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-delaunay/delaunay.md',
    'repo/docs/d3-delaunay/voronoi.md',
    'repo/docs/d3-polygon.md',
    'repo/docs/d3-random.md',
    'repo/docs/d3-scale-chromatic/cyclical.md',
    'repo/docs/d3-timer.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
