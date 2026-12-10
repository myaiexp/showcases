// phaser example: Arcade: Collision Categories
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: Collision Categories',
  summary:
    'Red and blue balls each get a collision category from nextCategory. Each colour collides with its own colour and with the walls, but passes through the other, so two crowds share one space.',
  section: 'Arcade Physics',
  tags: ['nextCategory', 'setCollisionCategory', 'setCollidesWith', 'physics.add.collider'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
