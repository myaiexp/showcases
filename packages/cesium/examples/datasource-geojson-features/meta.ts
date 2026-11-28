// cesium example: GeoJSON: styled features
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "GeoJSON: styled features",
  summary:
    "An inline FeatureCollection loaded with default stroke and fill, then each feature's properties drive its colour and extrusion; ground clamping switches.",
  section: "Data sources",
  tags: ["GeoJsonDataSource.load","clampToGround","Entity.properties","markerSize"],
  docs: [
    "repo/packages/engine/Source/DataSources/GeoJsonDataSource.js",
    "repo/packages/engine/Source/DataSources/Entity.js",
    "repo/packages/engine/Source/DataSources/PropertyBag.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/HeadingPitchRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
