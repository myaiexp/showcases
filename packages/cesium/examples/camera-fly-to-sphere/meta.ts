// cesium example: Camera flyToBoundingSphere
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Camera flyToBoundingSphere",
  summary:
    "flyToBoundingSphere frames three regions, each a BoundingSphere, from a new heading each flight.",
  section: "Camera",
  tags: ["Camera.flyToBoundingSphere","BoundingSphere","HeadingPitchRange"],
  docs: [
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/core/Source/BoundingSphere.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
