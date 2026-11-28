// cesium example: Inline CZML
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Inline CZML",
  summary:
    "CzmlDataSource.load of a CZML array: a document clock, and an aircraft with sampled position, label and a trailing path.",
  section: "Data sources",
  tags: ["CzmlDataSource.load","CZML","clock","path"],
  docs: [
    "repo/packages/engine/Source/DataSources/CzmlDataSource.js",
    "repo/packages/engine/Source/DataSources/DataSource.js",
    "repo/packages/core/Source/Clock.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
