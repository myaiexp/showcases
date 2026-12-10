// phaser example: Tilemap: Collision and renderDebug
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tilemap: Collision and renderDebug',
  summary:
    'setCollision marks stone tiles solid, physics.add.collider keeps bouncing balls on them, and renderDebug draws collision tiles in colour. Balls roll through the dirt corridors of a small cave.',
  section: 'Tilemaps',
  tags: ['setCollision', 'physics.add.collider', 'renderDebug', 'setCollisionByExclusion'],
  docs: ['repo/skills/tilemaps/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
