// cesium example: Corridor corner types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Corridor corner types",
  summary:
    "CorridorGraphics along a path with ROUNDED, MITERED and BEVELED corners, extruded above the ground.",
  section: "Entities",
  tags: ["CorridorGraphics","CornerType","extrudedHeight"],
  docs: [
    "repo/packages/engine/Source/DataSources/CorridorGraphics.js",
    "repo/packages/core/Source/CornerType.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
