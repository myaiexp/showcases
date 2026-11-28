// cesium example: Colour and size over life
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour and size over life',
  summary:
    'Two ParticleSystems stack a fire and its smoke: startColor and endColor with alpha, and startScale and endScale, interpolate over each particle\'s life, with life times set by a minimum and maximum.',
  section: 'Particles',
  tags: ['ParticleSystem', 'startColor', 'endColor', 'startScale', 'endScale', 'minimumParticleLife'],
  docs: [
    'repo/packages/engine/Source/Scene/ParticleSystem.js',
    'repo/packages/engine/Source/Scene/ConeEmitter.js',
    'repo/packages/engine/Source/Scene/Particle.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/engine/Source/Core/Transforms.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
