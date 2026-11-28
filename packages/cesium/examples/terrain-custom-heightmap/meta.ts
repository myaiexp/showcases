// cesium example: Custom heightmap terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom heightmap terrain",
  summary:
    "A CustomHeightmapTerrainProvider whose callback returns a volcano with a crater for every tile Cesium requests.",
  section: "Terrain",
  tags: ["CustomHeightmapTerrainProvider","tilingScheme.tileXYToRectangle","CesiumWidget.terrainProvider"],
  docs: [
    "repo/packages/engine/Source/Core/CustomHeightmapTerrainProvider.js",
    "repo/packages/engine/Source/Scene/Globe.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
