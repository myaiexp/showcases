// melonjs example: A Tile Map Written by Hand
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Tile Map Written by Hand',
  summary:
    'The tilemap asset type is the Tiled reader for maps nobody edited in Tiled: a layer can list its tiles as { id, x, y, attributes } and carry an attributes object where properties would go, and the same cell read-back works.',
  section: 'Tilemaps',
  tags: ['tilemap', 'tiles', 'attributes', 'level.load', 'getTileProperties', 'TileMap'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-loading-assets/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
