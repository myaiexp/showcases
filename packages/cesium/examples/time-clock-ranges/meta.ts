// cesium example: Clock ranges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Clock ranges",
  summary:
    "ClockRange LOOP_STOP, CLAMPED and UNBOUNDED on a six-hour window, with a label showing the clock time on a lit globe.",
  section: "Time and animation",
  tags: ["Clock.clockRange","ClockRange","Clock.startTime","Clock.stopTime"],
  docs: [
    "repo/packages/core/Source/Clock.js",
    "repo/packages/core/Source/ClockRange.js",
    "repo/packages/engine/Source/Scene/Globe.js",
    "repo/packages/engine/Source/DataSources/CallbackProperty.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
