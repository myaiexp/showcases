// cesium example: Entity clustering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Entity clustering",
  summary:
    "EntityCluster on a CustomDataSource merges nearby points into numbered circles through clusterEvent, and splits them as the camera descends.",
  section: "Data sources",
  tags: ["EntityCluster","clusterEvent","pixelRange","minimumClusterSize"],
  docs: [
    "repo/packages/engine/Source/DataSources/EntityCluster.js",
    "repo/packages/engine/Source/DataSources/CustomDataSource.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
    "repo/packages/engine/Source/Scene/VerticalOrigin.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
