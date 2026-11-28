// cesium example: Slope and aspect ramps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Slope and aspect ramps",
  summary:
    "SlopeRamp colours by steepness and AspectRamp by compass facing, each from a painted colour strip.",
  section: "Terrain",
  tags: ["Material.fromType","SlopeRamp","AspectRamp","Globe.material"],
  docs: [
    "repo/packages/engine/Source/Scene/Material.js",
    "repo/Documentation/FabricGuide/README.md",
    "repo/packages/engine/Source/Scene/Globe.js"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
