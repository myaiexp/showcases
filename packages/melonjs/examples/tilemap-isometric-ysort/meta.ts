// melonjs example: Isometric Map with Y-Sorting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Isometric Map with Y-Sorting',
  summary:
    'An isometric Tiled map drawn from diamond tiles; world.sortOn y orders objects as they move so a walker passes in front of and behind sprites, while the tile layer itself stays one piece under them.',
  section: 'Tilemaps',
  tags: ['isometric', 'orientation', 'sortOn', 'sortOffset', 'level.load', 'Sprite', 'toIso'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
