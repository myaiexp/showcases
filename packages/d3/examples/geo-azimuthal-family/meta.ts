// d3 example: The azimuthal projections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The azimuthal projections",
  summary: "Five projections that map the sphere to a plane around a centre point: equal-area, equidistant, gnomonic, orthographic and stereographic, all turning about the same axis. Each keeps something different true; the gnomonic makes great circles straight, the stereographic keeps angles, and the orthographic is the view from space.",
  section: "d3-geo",
  tags: ["geoAzimuthalEqualArea","geoAzimuthalEquidistant","geoGnomonic","geoOrthographic","geoStereographic","projection.rotate","projection.clipAngle","geoGraticule10"],
  docs: ["repo/docs/d3-geo/azimuthal.md","repo/docs/d3-geo/projection.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
