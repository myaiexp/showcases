// d3 example: A projection of your own
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A projection of your own",
  summary: "geoProjectionMutator wraps a raw projection factory: a function of (λ, φ) in radians returning unitless [x, y]. This raw projection blends equirectangular and sinusoidal with a single parameter, and the mutate call rebuilds it when the slider moves; the projection also exposes invert because the raw function does.",
  section: "d3-geo",
  tags: ["geoProjection","geoProjectionMutator","projection.invert","projection.fitExtent","geoGraticule10","geoPath"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
