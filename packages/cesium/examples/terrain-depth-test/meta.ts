// cesium example: Depth test against terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Depth test against terrain",
  summary:
    "Globe.depthTestAgainstTerrain decides whether markers behind a peak are hidden by it or drawn on top.",
  section: "Terrain",
  tags: ["Globe.depthTestAgainstTerrain"],
  docs: [
    "repo/packages/engine/Source/Scene/Globe.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
