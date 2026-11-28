// cesium example: JulianDate arithmetic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "JulianDate arithmetic",
  summary:
    "addHours and toGregorianDate turn one clock into four cities' local times; the full view reads out ISO text, the day number and TAI minus UTC.",
  section: "Time and animation",
  tags: ["JulianDate.addHours","JulianDate.toGregorianDate","JulianDate.toIso8601","JulianDate.computeTaiMinusUtc"],
  docs: [
    "repo/packages/core/Source/JulianDate.js",
    "repo/packages/core/Source/GregorianDate.js",
    "repo/packages/engine/Source/DataSources/CallbackProperty.js",
    "repo/packages/core/Source/Cartesian3.js",
    "repo/packages/engine/Source/Widget/CesiumWidget.js",
    "repo/packages/core/Source/Color.js",
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
