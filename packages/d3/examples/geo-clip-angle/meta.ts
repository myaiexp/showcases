// d3 example: clipAngle: how much of the sphere
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "clipAngle: how much of the sphere",
  summary: "projection.clipAngle(θ) cuts the sphere with a small circle θ degrees from the projection's centre; geometry past it is clipped before projecting. On a stereographic projection a growing angle shows more and more of the far hemisphere stretched out; a null angle clips to the antimeridian only.",
  section: "d3-geo",
  tags: ["projection.clipAngle","geoStereographic","geoOrthographic","geoAzimuthalEquidistant","projection.rotate","geoGraticule10","geoClipCircle"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/azimuthal.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
