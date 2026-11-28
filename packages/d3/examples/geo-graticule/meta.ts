// d3 example: Graticules: extent, step and outline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Graticules: extent, step and outline",
  summary: "geoGraticule generates the lines of constant longitude and latitude. step sets minor spacing, stepMajor the spacing of the meridians that run pole to pole, extent crops it to a region, lines() returns the pieces, outline() the boundary polygon. A fan of lines on a rotating globe shows the settings; sliders adjust them.",
  section: "d3-geo",
  tags: ["geoGraticule","graticule.step","graticule.stepMajor","graticule.stepMinor","graticule.extent","graticule.extentMajor","graticule.outline","graticule.lines","graticule.precision","geoOrthographic"],
  docs: ["repo/docs/d3-geo/shape.md","repo/docs/d3-geo/azimuthal.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/projection.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
