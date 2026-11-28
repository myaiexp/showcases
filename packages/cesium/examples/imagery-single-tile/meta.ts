// cesium example: Single-tile imagery
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Single-tile imagery",
  summary:
    "SingleTileImageryProvider stretches one canvas-painted data: URL over a rectangle of Europe, with alpha.",
  section: "Imagery",
  tags: ["SingleTileImageryProvider.fromUrl","ImageryLayer.fromProviderAsync","ImageryLayer.alpha"],
  docs: [
    "repo/packages/engine/Source/Scene/SingleTileImageryProvider.js",
    "repo/packages/engine/Source/Scene/ImageryLayer.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
