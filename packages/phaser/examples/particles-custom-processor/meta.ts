// phaser example: Particles: Custom Processor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles: Custom Processor',
  summary:
    'A ParticleProcessor subclass adds wind to every particle each frame. Its strength is tweened from a left gust to a right gust and back.',
  section: 'Particles',
  tags: ['ParticleProcessor', 'addParticleProcessor', 'update'],
  docs: ['repo/skills/particles/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
