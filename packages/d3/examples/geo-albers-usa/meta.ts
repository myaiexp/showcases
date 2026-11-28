// d3 example: geoAlbersUsa and its insets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "geoAlbersUsa and its insets",
  summary: "geoAlbersUsa is a composite: the lower 48 in an Albers conic, with Alaska and Hawaii scaled and moved into the corner. It only accepts points in the US, so projection(point) returns null elsewhere. The full view tests the pointer against that rule; the card moves a ghost dot over the map.",
  section: "d3-geo",
  tags: ["geoAlbersUsa","projection.scale","projection.translate","projection.invert","geoPath","geoGraticule10"],
  docs: ["repo/docs/d3-geo/conic.md","repo/docs/d3-geo/projection.md","repo/docs/d3-geo/path.md","repo/docs/d3-geo/shape.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
