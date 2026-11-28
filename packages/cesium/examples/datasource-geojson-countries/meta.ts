// cesium example: GeoJSON: world countries
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "GeoJSON: world countries",
  summary:
    "GeoJsonDataSource.load takes a TopoJSON object straight from world-atlas; each country entity is recoloured and extruded.",
  section: "Data sources",
  tags: ["GeoJsonDataSource.load","TopoJSON","DataSourceCollection.add","Entity.polygon"],
  docs: [
    "repo/packages/engine/Source/DataSources/GeoJsonDataSource.js",
    "repo/packages/engine/Source/DataSources/DataSourceCollection.js",
    "repo/packages/engine/Source/DataSources/PolygonGraphics.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
