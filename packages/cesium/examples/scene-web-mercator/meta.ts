// cesium example: Web Mercator projection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Web Mercator projection",
  summary:
    "A 2D map using WebMercatorProjection, where equal squares stretch toward the pole; the full view switches to GeographicProjection.",
  section: "Scene modes",
  tags: ["WebMercatorProjection","GeographicProjection","mapProjection","SceneMode.SCENE2D"],
  docs: [
    "repo/packages/core/Source/WebMercatorProjection.js",
    "repo/packages/core/Source/GeographicProjection.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
    "repo/packages/core/Source/Rectangle.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
