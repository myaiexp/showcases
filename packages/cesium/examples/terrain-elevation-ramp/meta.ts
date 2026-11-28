// cesium example: Elevation ramp material
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Elevation ramp material",
  summary:
    "The ElevationRamp material maps terrain height to a canvas-painted colour strip between minimumHeight and maximumHeight.",
  section: "Terrain",
  tags: ["Material.fromType","ElevationRamp","minimumHeight","maximumHeight"],
  docs: [
    "repo/packages/engine/Source/Scene/Material.js",
    "repo/Documentation/FabricGuide/README.md",
    "repo/packages/engine/Source/Scene/Globe.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
