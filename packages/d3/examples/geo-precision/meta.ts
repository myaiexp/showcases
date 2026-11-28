// d3 example: projection.precision and adaptive sampling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "projection.precision and adaptive sampling",
  summary: "A straight line between two points on the globe is a curve once projected, so D3 subdivides edges until the projection is within the precision (in pixels) of the true curve. A large lon-lat rectangle on an orthographic globe shows it: precision 0 samples nothing, 0.3 is the default, and a coarse value leaves visible straight segments.",
  section: "d3-geo",
  tags: ["projection.precision","geoOrthographic","geoPath","geoGraticule10","geoStream"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/azimuthal.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md","repo/docs/d3-geo/stream.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
