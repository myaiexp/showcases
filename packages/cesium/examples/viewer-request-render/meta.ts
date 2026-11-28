// cesium example: Request render mode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Request render mode",
  summary:
    "requestRenderMode draws a frame only when the scene changes; a counter shows how few frames an idle globe costs.",
  section: "Viewer and widgets",
  tags: ["Viewer.requestRenderMode","Scene.requestRender","maximumRenderTimeChange"],
  docs: [
    "repo/packages/widgets/Source/Viewer/Viewer.js",
    "repo/packages/engine/Source/Scene/Scene.js",
    "repo/packages/engine/Source/DataSources/ConstantProperty.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
