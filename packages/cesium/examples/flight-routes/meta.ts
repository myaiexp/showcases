// cesium example: Routes through three scene modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Routes through three scene modes',
  summary:
    'Eight routes from Helsinki along ellipsoid geodesics, lifted into arcs and flown by sampled dots, while the scene morphs between the 3D globe, Columbus view and the flat 2D map.',
  section: 'Highlights',
  tags: ['EllipsoidGeodesic.interpolateUsingFraction', 'Scene.morphTo2D', 'Scene.morphToColumbusView', 'Scene.morphTo3D', 'PolylineGlowMaterialProperty', 'SampledPositionProperty'],
  docs: [
    'repo/packages/core/Source/EllipsoidGeodesic.js',
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/engine/Source/Scene/SceneMode.js',
    'repo/packages/engine/Source/DataSources/PolylineGraphics.js',
    'repo/packages/engine/Source/DataSources/PolylineGlowMaterialProperty.js',
    'repo/packages/engine/Source/DataSources/SampledPositionProperty.js',
    'repo/packages/core/Source/ClockRange.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
