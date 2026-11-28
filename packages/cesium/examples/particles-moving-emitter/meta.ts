// cesium example: A moving emitter leaves a trail
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A moving emitter leaves a trail',
  summary:
    'The ParticleSystem\'s modelMatrix stays fixed while its emitterModelMatrix follows a jet around a circle, so every particle is left behind as a smoke trail; the jet itself is a Model steered by headingPitchRollToFixedFrame.',
  section: 'Particles',
  tags: ['ParticleSystem.emitterModelMatrix', 'ParticleSystem.modelMatrix', 'CircleEmitter'],
  docs: [
    'repo/packages/engine/Source/Scene/ParticleSystem.js',
    'repo/packages/engine/Source/Scene/CircleEmitter.js',
    'repo/packages/engine/Source/Core/Transforms.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/HeadingPitchRoll.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
