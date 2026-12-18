// d3 example: A globe you can spin
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A globe you can spin',
  summary:
    'The world on an orthographic projection, drawn to canvas every frame by a d3.timer that turns it. Drag to rotate it by hand; hover to name a country, found by inverting the projection and testing each shape with geoContains.',
  section: 'Highlights',
  tags: ['geoOrthographic', 'geoPath', 'geoGraticule10', 'projection.rotate', 'projection.invert', 'geoContains', 'geoDistance', 'drag', 'timer'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-geo/azimuthal.md',
    'repo/docs/d3-geo/path.md',
    'repo/docs/d3-geo/projection.md',
    'repo/docs/d3-geo/shape.md',
    'repo/docs/d3-geo/math.md',
    'repo/docs/d3-drag.md',
    'repo/docs/d3-timer.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
