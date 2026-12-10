// phaser example: Tilemap: Query Tiles Near the Pointer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tilemap: Query Tiles Near the Pointer',
  summary:
    'getTilesWithinShape returns the tiles under a circle that follows the pointer, and each one is tinted by its distance. getTileAtWorldXY names the single tile under the centre. Cards move a scripted pointer.',
  section: 'Tilemaps',
  tags: ['getTilesWithinShape', 'getTileAtWorldXY', 'tile.tint', 'Phaser.Geom.Circle'],
  docs: ['repo/skills/tilemaps/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
