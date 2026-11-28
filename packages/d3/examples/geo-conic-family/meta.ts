// d3 example: The conic projections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The conic projections",
  summary: "Conformal, equal-area and equidistant cones, plus Albers, a conic equal-area with standard parallels chosen for the US. conic.parallels sets the two latitudes where the cone cuts the globe and distortion is zero; the sliders move them and the map re-bends.",
  section: "d3-geo",
  tags: ["geoConicConformal","geoConicEqualArea","geoConicEquidistant","geoAlbers","conic.parallels","projection.rotate","projection.center","projection.fitExtent"],
  docs: ["repo/docs/d3-geo/conic.md","repo/docs/d3-geo/projection.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
