// cesium example: 2D rectangle views
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "2D rectangle views",
  summary:
    "In SCENE2D the camera's flyTo destination can be a Rectangle; four regions are visited in turn.",
  section: "Scene modes",
  tags: ["SceneMode.SCENE2D","Camera.flyTo","Rectangle"],
  docs: [
    "repo/packages/engine/Source/Scene/SceneMode.js",
    "repo/packages/engine/Source/Scene/Camera.js",
    "repo/packages/core/Source/Rectangle.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
