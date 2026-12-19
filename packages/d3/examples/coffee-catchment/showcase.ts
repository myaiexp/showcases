// d3 showcase: Coffee Catchment
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Coffee Catchment',
  summary:
    'Where would you open a coffee shop? A seeded city of four thousand residents is drawn as density contours, and every resident walks to the nearest of six shops, so each shop owns a Voronoi cell and the residents counted in it by Delaunay.find are its score. Drag your shop and watch your catchment change, turn on the heat map to see the score at every spot, then let the rivals each move to their best response and watch them crowd toward the middle.',
  tags: [
    'contourDensity',
    'contours',
    'Delaunay',
    'delaunay.find',
    'voronoi.cellPolygon',
    'voronoi.render',
    'drag',
    'drag.container',
    'drag.subject',
    'selection.transition',
    'transition.tween',
    'scaleSequential',
    'interpolateRgbBasis',
    'timer',
    'format',
    'randomLcg',
    'randomNormal',
    'mean',
  ],
  docs: [
    'repo/docs/d3-delaunay/delaunay.md',
    'repo/docs/d3-delaunay/voronoi.md',
    'repo/docs/d3-contour/density.md',
    'repo/docs/d3-contour/contour.md',
    'repo/docs/d3-drag.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-scale/sequential.md',
    'repo/docs/d3-interpolate/color.md',
    'repo/docs/d3-timer.md',
    'repo/docs/d3-format.md',
    'repo/docs/d3-random.md',
    'repo/docs/d3-array/summarize.md',
  ],
  added: '2026-12-19',
});
