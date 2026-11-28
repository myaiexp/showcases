// deck-gl example: MVTLayer extruded buildings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "MVTLayer extruded buildings",
  summary:
    "With the default renderSubLayers an MVTLayer takes every GeoJsonLayer prop. extruded and getElevation turn the height property of the buildings layer into prisms, whatever the binary tile format.",
  section: 'Geo layers',
  tags: ["MVTLayer","extruded","getElevation","binary","material"],
  docs: ["repo/docs/api-reference/geo-layers/mvt-layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
