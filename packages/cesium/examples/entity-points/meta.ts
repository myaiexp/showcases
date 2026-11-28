// cesium example: Entity points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Entity points",
  summary:
    "PointGraphics with outline, plus scaleByDistance and translucencyByDistance so points swell and fade as the camera moves.",
  section: "Entities",
  tags: ["PointGraphics","NearFarScalar","scaleByDistance","translucencyByDistance"],
  docs: [
    "repo/packages/engine/Source/DataSources/PointGraphics.js",
    "repo/packages/core/Source/NearFarScalar.js",
    "repo/packages/engine/Source/DataSources/Entity.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
