// cesium example: Camera move events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Camera move events",
  summary:
    "moveStart, moveEnd and changed (with percentageChanged) counted as the camera flies between spots.",
  section: "Camera",
  tags: ["Camera.moveStart","Camera.moveEnd","Camera.changed","percentageChanged"],
  docs: [
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
