// cesium example: Polygon with holes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polygon with holes",
  summary:
    "PolygonGraphics from a PolygonHierarchy with two holes, extruded and outlined; the height breathes in the card.",
  section: "Entities",
  tags: ["PolygonGraphics","PolygonHierarchy","extrudedHeight","holes"],
  docs: [
    "repo/packages/engine/Source/DataSources/PolygonGraphics.js",
    "repo/packages/core/Source/PolygonHierarchy.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
