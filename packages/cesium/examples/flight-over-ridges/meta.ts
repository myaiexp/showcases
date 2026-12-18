// cesium example: Flight over a made-up range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flight over a made-up range',
  summary:
    'Terrain computed tile by tile from a height callback, an airliner flown along sampled positions and turned by its velocity, a glowing trail, and turbines clamped to the ground with their rotors animated.',
  section: 'Highlights',
  tags: [
    'CustomHeightmapTerrainProvider',
    'createElevationBandMaterial',
    'SampledPositionProperty',
    'VelocityOrientationProperty',
    'PathGraphics',
    'ModelGraphics.runAnimations',
    'HeightReference.CLAMP_TO_GROUND',
    'trackedEntity',
  ],
  docs: [
    'repo/packages/engine/Source/Core/CustomHeightmapTerrainProvider.js',
    'repo/packages/engine/Source/Scene/createElevationBandMaterial.js',
    'repo/packages/engine/Source/DataSources/SampledPositionProperty.js',
    'repo/packages/engine/Source/DataSources/VelocityOrientationProperty.js',
    'repo/packages/engine/Source/DataSources/PathGraphics.js',
    'repo/packages/engine/Source/DataSources/ModelGraphics.js',
    'repo/packages/engine/Source/DataSources/PolylineGlowMaterialProperty.js',
    'repo/packages/engine/Source/DataSources/Entity.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/ClockRange.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
