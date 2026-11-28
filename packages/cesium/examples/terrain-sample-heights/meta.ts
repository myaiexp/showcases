// cesium example: Sampling terrain heights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sampling terrain heights",
  summary:
    "sampleTerrain fills in heights along a line of Cartographic points, then a polyline and a label follow the mountains.",
  section: "Terrain",
  tags: ["sampleTerrain","Cartographic","CustomHeightmapTerrainProvider"],
  docs: [
    "repo/packages/engine/Source/Core/sampleTerrain.js",
    "repo/packages/engine/Source/Core/CustomHeightmapTerrainProvider.js",
    "repo/packages/core/Source/Cartographic.js",
    "repo/packages/core/Source/Cartesian2.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
