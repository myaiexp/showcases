// cesium example: Vertical exaggeration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Vertical exaggeration",
  summary:
    "scene.verticalExaggeration stretches computed mountains upward, with verticalExaggerationRelativeHeight as the fixed level.",
  section: "Terrain",
  tags: ["Scene.verticalExaggeration","Scene.verticalExaggerationRelativeHeight"],
  docs: [
    "repo/packages/engine/Source/Scene/Scene.js",
    "repo/packages/engine/Source/Core/CustomHeightmapTerrainProvider.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
