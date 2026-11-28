// cesium example: Entity availability
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Entity availability",
  summary:
    "Entity.availability gives each of eight markers its own TimeInterval, so they appear and vanish in sequence around the clock.",
  section: "Time and animation",
  tags: ["Entity.availability","TimeInterval","TimeIntervalCollection"],
  docs: [
    "repo/packages/engine/Source/DataSources/Entity.js",
    "repo/packages/core/Source/TimeInterval.js",
    "repo/packages/core/Source/TimeIntervalCollection.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/ClockRange.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
