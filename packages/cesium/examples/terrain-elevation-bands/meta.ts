// cesium example: Elevation band material
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Elevation band material",
  summary:
    "createElevationBandMaterial colours the globe by height in a gradient layer, with a thin marked-height band above it.",
  section: "Terrain",
  tags: ["createElevationBandMaterial","Globe.material","extendDownwards"],
  docs: [
    "repo/packages/engine/Source/Scene/createElevationBandMaterial.js",
    "repo/packages/engine/Source/Scene/Globe.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
