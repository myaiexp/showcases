// d3 example: geoIdentity and reflectY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoIdentity and reflectY",
  summary: "geoIdentity is a projection that does nothing but scale, translate and reflect, so geoPath can draw and fit planar GeoJSON in screen units. SVG's y axis points down; a shape built with y up (here a rose curve) comes out upside down until reflectY(true). A toggle flips it and fitSize recentres the shape.",
  section: "d3-geo",
  tags: ["geoIdentity","projection.reflectY","projection.reflectX","projection.fitSize","projection.angle","geoPath"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/path.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
