// phaser example: Tilemap: Tile Tint Wave
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tilemap: Tile Tint Wave',
  summary:
    'forEachTile visits every tile of a layer each frame and sets its tint and alpha from a travelling wave, so the whole map ripples. Tile tint and alpha are per-tile properties of the CPU layer.',
  section: 'Tilemaps',
  tags: ['forEachTile', 'tile.tint', 'tile.alpha', 'TilemapLayer'],
  docs: ['repo/skills/tilemaps/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
