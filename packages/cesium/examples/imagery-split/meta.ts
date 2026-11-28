// cesium example: Split imagery
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Split imagery",
  summary:
    "Two layers with splitDirection LEFT and RIGHT either side of scene.splitPosition: greyscale against colour.",
  section: "Imagery",
  tags: ["ImageryLayer.splitDirection","SplitDirection","Scene.splitPosition"],
  docs: [
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/engine/Source/Scene/Scene.js",
    "repo/packages/engine/Source/Scene/SplitDirection.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
