// melonjs example: Fireworks: rockets, trails, particle bursts and bloom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fireworks: rockets, trails, particle bursts and bloom',
  summary:
    'Rockets are custom Renderables that climb under gravity with a Trail ribbon behind them; at the top of the arc each bursts into a ParticleEmitter whose sparks run white-hot to ember through tintOverLife. A BloomEffect on the camera makes it read as light.',
  section: 'Highlights',
  tags: ['ParticleEmitter', 'burstParticles', 'tintOverLife', 'autoDestroyOnComplete', 'Trail', 'BloomEffect', 'addPostEffect', 'timer.setInterval'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-particles-and-trails/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-renderables/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
