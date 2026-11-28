// deck-gl example: MVTLayer basics
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "MVTLayer basics",
  summary:
    "A URL template of Mapbox Vector Tiles, styled by feature: getFillColor reads the layerName every feature carries, getLineWidth its class. The tiles are encoded in code and served by a pretend server through loadOptions.",
  section: 'Geo layers',
  tags: ["MVTLayer","data","getFillColor","getLineWidth","loadOptions","pickable"],
  docs: ["repo/docs/api-reference/geo-layers/mvt-layer.md","repo/docs/api-reference/geo-layers/tile-layer.md","repo/docs/api-reference/core/layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
