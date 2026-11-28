// d3 example: Great arcs with geoInterpolate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Great arcs with geoInterpolate",
  summary: "geoInterpolate(a, b) returns a function of t that walks the great circle between two lon-lat points at constant speed. Flights leave London for ten cities: the arc is sampled from the interpolator and drawn as a LineString, a dot rides each one, and the globe turns slowly beneath them.",
  section: "d3-geo",
  tags: ["geoInterpolate","geoDistance","geoOrthographic","geoPath","projection.rotate","geoLength"],
  docs: ["repo/docs/d3-geo/math.md","repo/docs/d3-geo/azimuthal.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
