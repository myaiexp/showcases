// cesium example: Firework bursts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Firework bursts',
  summary:
    'ParticleBurst events with emissionRate 0 in looping three-second ParticleSystems: each burst throws sixty to eighty glowing sparks from a SphereEmitter that fade and fall under an updateCallback.',
  section: 'Particles',
  tags: ['ParticleBurst', 'ParticleSystem.bursts', 'loop', 'lifetime', 'SphereEmitter'],
  docs: [
    'repo/packages/engine/Source/Scene/ParticleBurst.js',
    'repo/packages/engine/Source/Scene/ParticleSystem.js',
    'repo/packages/engine/Source/Scene/SphereEmitter.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/engine/Source/Core/Transforms.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
