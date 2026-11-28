// cesium example: Camera field of view
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Camera field of view",
  summary:
    "The camera's PerspectiveFrustum fov widened and narrowed over a row of cylinders, with the near plane in the full view.",
  section: "Camera",
  tags: ["PerspectiveFrustum.fov","PerspectiveFrustum.near","Camera.frustum"],
  docs: [
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/core/Source/PerspectiveFrustum.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
