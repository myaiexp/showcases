// cesium example: A smoking volcano
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A smoking volcano',
  summary:
    'A cone with a crater computed as terrain, a smoke plume from a cone emitter drifting on a wind applied in updateCallback, and ember bursts falling back to the slopes, all in the summit’s east-north-up frame.',
  section: 'Highlights',
  tags: ['ParticleSystem', 'ConeEmitter', 'SphereEmitter', 'ParticleBurst', 'updateCallback', 'Transforms.eastNorthUpToFixedFrame', 'Camera.lookAt', 'CustomHeightmapTerrainProvider', 'createElevationBandMaterial'],
  docs: [
    'repo/packages/engine/Source/Scene/ParticleSystem.js',
    'repo/packages/engine/Source/Scene/ConeEmitter.js',
    'repo/packages/engine/Source/Scene/SphereEmitter.js',
    'repo/packages/engine/Source/Scene/ParticleBurst.js',
    'repo/packages/engine/Source/Scene/Particle.js',
    'repo/packages/engine/Source/Core/Transforms.js',
    'repo/packages/engine/Source/Scene/Camera.js',
    'repo/packages/engine/Source/Core/CustomHeightmapTerrainProvider.js',
    'repo/packages/engine/Source/Scene/createElevationBandMaterial.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
