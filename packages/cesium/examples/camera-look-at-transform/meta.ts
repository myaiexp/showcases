// cesium example: Camera lookAtTransform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Camera lookAtTransform",
  summary:
    "A camera locked to a local east-north-up frame over San Francisco, circling a ring of boxes while the frame holds still.",
  section: "Camera",
  tags: ["Camera.lookAtTransform","Transforms.eastNorthUpToFixedFrame"],
  docs: [
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/engine/Source/Core/Transforms.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
