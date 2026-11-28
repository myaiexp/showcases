// cesium example: Elevation contour lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Elevation contour lines",
  summary:
    "The ElevationContour globe material draws contour lines whose spacing and width can be changed.",
  section: "Terrain",
  tags: ["Material.fromType","ElevationContour","spacing","width"],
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
