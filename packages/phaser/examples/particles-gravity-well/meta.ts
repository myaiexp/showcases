// phaser example: Particles: Gravity Well
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles: Gravity Well',
  summary:
    'createGravityWell pulls particles toward a point with inverse-square force. The well drifts around on a tween and flips to repelling when its power goes negative.',
  section: 'Particles',
  tags: ['createGravityWell', 'GravityWell', 'power', 'epsilon'],
  docs: ['repo/skills/particles/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
