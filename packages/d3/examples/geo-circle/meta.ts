// d3 example: geoCircle ripples
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoCircle ripples",
  summary: "geoCircle generates a spherical circle as a Polygon: every point at an angular radius from a centre. Concentric circles spreading from a city are drawn on an orthographic globe, each circle's radius in degrees growing with time; precision sets how finely the ring is sampled. Pick the centre from the select.",
  section: "d3-geo",
  tags: ["geoCircle","circle.center","circle.radius","circle.precision","geoOrthographic","geoDistance","projection.rotate"],
  docs: ["repo/docs/d3-geo/shape.md","repo/docs/d3-geo/azimuthal.md","repo/docs/d3-geo/math.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
