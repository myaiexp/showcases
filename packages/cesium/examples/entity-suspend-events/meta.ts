// cesium example: Suspending collection events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Suspending collection events",
  summary:
    "EntityCollection.suspendEvents and resumeEvents fold a batch of adds into one collectionChanged event; a counter shows the difference.",
  section: "Entities",
  tags: ["EntityCollection.suspendEvents","EntityCollection.resumeEvents","collectionChanged"],
  docs: [
    "repo/packages/engine/Source/DataSources/EntityCollection.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
