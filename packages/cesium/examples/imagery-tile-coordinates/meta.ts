// cesium example: Tile coordinates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tile coordinates",
  summary:
    "TileCoordinatesImageryProvider labels each tile with level, x and y while the camera descends and climbs.",
  section: "Imagery",
  tags: ["TileCoordinatesImageryProvider","ImageryLayerCollection.addImageryProvider"],
  docs: [
    "repo/packages/engine/Source/Scene/TileCoordinatesImageryProvider.js",
    "repo/packages/engine/Source/Scene/ImageryLayerCollection.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
