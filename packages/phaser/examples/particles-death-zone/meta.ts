// phaser example: Particles: Death Zone
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles: Death Zone',
  summary:
    'A rain emitter falls under gravity. A death zone of type onEnter removes drops that touch a floating platform, and the platform is hit by the deathzone event.',
  section: 'Particles',
  tags: ['deathZone', 'onEnter', 'onLeave', 'deathzone'],
  docs: ['repo/skills/particles/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
