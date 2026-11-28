// cesium example: Globe translucency
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Globe translucency",
  summary:
    "globe.translucency makes the surface see-through so chambers buried below sea level show through the mountains.",
  section: "Terrain",
  tags: ["Globe.translucency","GlobeTranslucency.frontFaceAlpha","GlobeTranslucency.enabled"],
  docs: [
    "repo/packages/engine/Source/Scene/Globe.js",
    "repo/packages/engine/Source/Scene/GlobeTranslucency.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
