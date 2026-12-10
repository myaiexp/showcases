// phaser example: Matter: Thrust and Forces
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matter: Thrust and Forces',
  summary:
    'A ship under Matter physics uses thrust, thrustLeft and setAngularVelocity to steer, with frictionAir limiting speed. Forces are tiny values, since Matter works in units per step.',
  section: 'Matter Physics',
  tags: ['thrust', 'thrustLeft', 'applyForce', 'setAngularVelocity', 'setFrictionAir'],
  docs: ['repo/skills/physics-matter/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
