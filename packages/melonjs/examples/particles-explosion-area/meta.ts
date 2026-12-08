// melonjs example: Explosion: Spawn Area and One-Shot Cleanup
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Explosion: Spawn Area and One-Shot Cleanup',
  summary:
    'width and height are the spawn area, 1 by default so a burst starts from one pixel; sizing it to the source spreads the burst. autoDestroyOnComplete removes a one-shot emitter once its particles finish and onComplete fires then.',
  section: 'Particles and trails',
  tags: ['ParticleEmitter', 'width', 'height', 'autoDestroyOnComplete', 'onComplete', 'burstParticles', 'speedVariation', 'textureAdditive'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-particles-and-trails/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
