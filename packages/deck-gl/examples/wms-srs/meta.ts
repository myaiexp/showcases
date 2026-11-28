// deck-gl example: WMSLayer srs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "WMSLayer srs",
  summary:
    "srs sets the Spatial Reference System the images are requested in: auto asks for EPSG:3857 in a MapView, EPSG:4326 asks for a plate carree image that the layer stretches over the web mercator map, which the graticule makes visible.",
  section: 'Geo layers',
  tags: ["WMSLayer","srs","layers","EPSG:3857","EPSG:4326"],
  docs: ["repo/docs/api-reference/geo-layers/wms-layer.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
