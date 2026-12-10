// phaser example: Arcade: World Bounds Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arcade: World Bounds Events',
  summary:
    'setBoundsCollision opens the bottom edge of the world, onWorldBounds makes bodies emit worldbounds events on the other edges, and each event flashes a wall segment where a ball hit.',
  section: 'Arcade Physics',
  tags: ['world.setBounds', 'setBoundsCollision', 'onWorldBounds', 'worldbounds'],
  docs: ['repo/skills/physics-arcade/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
