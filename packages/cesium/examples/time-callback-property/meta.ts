// cesium example: Callback property
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Callback property",
  summary:
    "A CallbackProperty computes an entity's position and radius from the evaluation time every frame; a slider changes its speed.",
  section: "Time and animation",
  tags: ["CallbackProperty","CallbackPositionProperty","isConstant"],
  docs: [
    "repo/packages/engine/Source/DataSources/CallbackProperty.js",
    "repo/packages/engine/Source/DataSources/CallbackPositionProperty.js",
    "repo/packages/engine/Source/DataSources/Property.js",
    "repo/packages/engine/Source/DataSources/EllipsoidGraphics.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
