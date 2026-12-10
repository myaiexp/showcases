// phaser example: Arcade: Moving Platform and Friction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Moving Platform and Friction',
  summary:
    'An immovable platform moves back and forth by velocity, and body friction carries the crates sitting on it along. One crate is not pushable, so the others bump into it and stop.',
  section: 'Arcade Physics',
  tags: ['setImmovable', 'setPushable', 'setFriction', 'allowGravity', 'setVelocityX'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
