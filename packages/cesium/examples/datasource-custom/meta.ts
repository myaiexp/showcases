// cesium example: Custom data sources
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom data sources",
  summary:
    "Three CustomDataSource layers of entities, each shown or hidden as a whole through its show flag.",
  section: "Data sources",
  tags: ["CustomDataSource","DataSourceCollection","DataSource.show"],
  docs: [
    "repo/packages/engine/Source/DataSources/CustomDataSource.js",
    "repo/packages/engine/Source/DataSources/DataSourceCollection.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
