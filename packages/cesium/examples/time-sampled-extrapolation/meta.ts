// cesium example: Sampled extrapolation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sampled extrapolation",
  summary:
    "After the last sample a property can disappear (NONE), stand still (HOLD) or carry on (EXTRAPOLATE); three points show each.",
  section: "Time and animation",
  tags: ["ExtrapolationType","SampledPositionProperty.forwardExtrapolationType","forwardExtrapolationDuration"],
  docs: [
    "repo/packages/engine/Source/DataSources/SampledPositionProperty.js",
    "repo/packages/engine/Source/DataSources/SampledProperty.js",
    "repo/packages/core/Source/ExtrapolationType.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/ClockRange.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
