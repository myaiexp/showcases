// cesium example: Ellipsoid shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ellipsoid shapes",
  summary:
    "EllipsoidGraphics as a squashed sphere, a hollow shell with innerRadii, and a wedge cut by minimumClock and maximumClock.",
  section: "Entities",
  tags: ["EllipsoidGraphics","radii","innerRadii","maximumClock"],
  docs: [
    "repo/packages/engine/Source/DataSources/EllipsoidGraphics.js",
    "repo/packages/engine/Source/DataSources/Entity.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/engine/Source/DataSources/ConstantProperty.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
