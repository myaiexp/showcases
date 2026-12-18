// d3 example: Zooming through 40,000 points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Zooming through 40,000 points',
  summary:
    'Forty thousand seeded points in nine clusters, drawn to canvas under SVG axes. Wheel and drag zoom through them: the zoom transform rescales the x and y scales and the canvas redraws from them, while a quadtree finds the point nearest the pointer. Cards fly between clusters with zoom.transform.',
  section: 'Highlights',
  tags: ['zoom', 'zoom.scaleExtent', 'zoom.translateExtent', 'zoom.extent', 'zoom.transform', 'zoomIdentity', 'transform.rescaleX', 'transform.rescaleY', 'quadtree', 'quadtree.find', 'randomNormal', 'randomLcg', 'axisBottom'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-zoom.md',
    'repo/docs/d3-quadtree.md',
    'repo/docs/d3-random.md',
    'repo/docs/d3-axis.md',
    'repo/docs/d3-scale/linear.md',
    'repo/docs/d3-scale-chromatic/categorical.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
