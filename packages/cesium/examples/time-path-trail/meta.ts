// cesium example: Path lead and trail time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Path lead and trail time",
  summary:
    "PathGraphics draws trailTime seconds behind and leadTime ahead of an orbiting satellite, with a glow material.",
  section: "Time and animation",
  tags: ["PathGraphics","leadTime","trailTime","resolution","SampledPositionProperty"],
  docs: [
    "repo/packages/engine/Source/DataSources/PathGraphics.js",
    "repo/packages/engine/Source/DataSources/SampledPositionProperty.js",
    "repo/packages/engine/Source/DataSources/PolylineGlowMaterialProperty.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
