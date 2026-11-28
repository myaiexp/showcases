// cesium example: Polyline arc types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polyline arc types",
  summary:
    "One London to Tokyo pair drawn three ways: GEODESIC, RHUMB and NONE, each with its own polyline material.",
  section: "Entities",
  tags: ["PolylineGraphics","ArcType","PolylineGlowMaterialProperty","PolylineDashMaterialProperty","PolylineArrowMaterialProperty"],
  docs: [
    "repo/packages/engine/Source/DataSources/PolylineGraphics.js",
    "repo/packages/core/Source/ArcType.js",
    "repo/packages/engine/Source/DataSources/PolylineGlowMaterialProperty.js",
    "repo/packages/engine/Source/DataSources/PolylineDashMaterialProperty.js",
    "repo/packages/engine/Source/DataSources/PolylineArrowMaterialProperty.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
