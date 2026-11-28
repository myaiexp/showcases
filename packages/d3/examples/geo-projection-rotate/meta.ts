// d3 example: projection.rotate: three angles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "projection.rotate: three angles",
  summary: "projection.rotate([λ, φ, γ]) turns the sphere before it is projected: λ spins about the polar axis, φ tilts the poles towards you, and γ rolls the picture in its own plane. Three sliders drive an orthographic globe and a flat equirectangular map of the same world; cards spin all three.",
  section: "d3-geo",
  tags: ["projection.rotate","geoOrthographic","geoEquirectangular","geoGraticule10","geoPath"],
  docs: ["repo/docs/d3-geo/projection.md","repo/docs/d3-geo/azimuthal.md","repo/docs/d3-geo/cylindrical.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
