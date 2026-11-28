// cesium example: Camera lookAt orbit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Camera lookAt orbit",
  summary:
    "lookAt holds a target in view from a HeadingPitchRange; changing the heading each frame orbits it.",
  section: "Camera",
  tags: ["Camera.lookAt","HeadingPitchRange"],
  docs: [
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
