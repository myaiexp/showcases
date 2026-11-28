// d3 example: center, scale and translate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "center, scale and translate",
  summary: "A projection is placed by three numbers: scale (pixels per radian), translate (where the projection's centre lands on screen) and center ([lon, lat], the point that goes there). Zoom is scale; panning is center. A Mercator map flies between cities by interpolating both, with a pixel cross-hair marking translate.",
  section: "d3-geo",
  tags: ["projection.center","projection.scale","projection.translate","geoMercator","geoPath","geoInterpolate"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/math.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
