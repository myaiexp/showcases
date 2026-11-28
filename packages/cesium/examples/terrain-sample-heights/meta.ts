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
    "repo/packages/core/Source/Cartographic.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
