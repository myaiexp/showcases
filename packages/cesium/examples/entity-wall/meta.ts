// cesium example: Wall with heights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Wall with heights",
  summary:
    "WallGraphics with a per-vertex top and bottom, a striped material, and an adjustable floor.",
  section: "Entities",
  tags: ["WallGraphics","maximumHeights","minimumHeights","StripeMaterialProperty"],
  docs: [
    "repo/packages/engine/Source/DataSources/WallGraphics.js",
    "repo/packages/engine/Source/DataSources/StripeMaterialProperty.js",
    "repo/packages/engine/Source/DataSources/StripeOrientation.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/engine/Source/DataSources/ConstantProperty.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
