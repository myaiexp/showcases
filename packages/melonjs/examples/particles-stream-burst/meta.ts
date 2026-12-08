// melonjs example: Particle Emitter: Stream and Burst
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle Emitter: Stream and Burst',
  summary:
    'A ParticleEmitter added to the world does nothing until you call streamParticles or burstParticles. Without an image its particles are white squares of textureSize, coloured by tint; speed, life, gravity and spread shape a fountain and a burst.',
  section: 'Particles and trails',
  tags: ['ParticleEmitter', 'streamParticles', 'burstParticles', 'stopStream', 'totalParticles', 'gravity', 'speed', 'minLife', 'maxLife', 'tint'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-particles-and-trails/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
