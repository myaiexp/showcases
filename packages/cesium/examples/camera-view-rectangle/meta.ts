// cesium example: Camera view rectangle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Camera view rectangle",
  summary:
    "computeViewRectangle reports the area the camera sees; a rectangle entity tracks a quarter of it as the camera sweeps.",
  section: "Camera",
  tags: ["Camera.computeViewRectangle","Rectangle"],
  docs: [
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/core/Source/Rectangle.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
    "repo/packages/engine/Source/DataSources/ConstantProperty.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
