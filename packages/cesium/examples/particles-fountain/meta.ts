// cesium example: Fountain with gravity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fountain with gravity',
  summary:
    'A ParticleSystem with a ConeEmitter shoots glowing drops upward and an updateCallback subtracts gravity from each particle\'s velocity every frame; rate and gravity are sliders.',
  section: 'Particles',
  tags: ['ParticleSystem', 'ConeEmitter', 'updateCallback', 'emissionRate', 'Particle.velocity'],
  docs: [
    'repo/packages/engine/Source/Scene/ParticleSystem.js',
    'repo/packages/engine/Source/Scene/ConeEmitter.js',
    'repo/packages/engine/Source/Scene/Particle.js',
    'repo/packages/engine/Source/Scene/ParticleEmitter.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/engine/Source/Core/Transforms.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
