// cesium example: Time interval collection property
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Time interval collection property",
  summary:
    "TimeIntervalCollectionProperty holds a colour and a word per time interval: an ellipse and label cycle GO, SLOW, STOP.",
  section: "Time and animation",
  tags: ["TimeIntervalCollectionProperty","TimeInterval","TimeIntervalCollection"],
  docs: [
    "repo/packages/engine/Source/DataSources/TimeIntervalCollectionProperty.js",
    "repo/packages/core/Source/TimeInterval.js",
    "repo/packages/core/Source/TimeIntervalCollection.js",
    "repo/packages/engine/Source/DataSources/ColorMaterialProperty.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/ClockRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
