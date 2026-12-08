// melonjs example: Tile Layers Built in Code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tile Layers Built in Code',
  summary:
    'TileLayer, Tileset and TilesetGroup need no Tiled: a layer made in code is the same class a map loads, filled with setCell. A PlacedTileLayer stacks decals at pixel positions on top, each with its own flip and alpha.',
  section: 'Tilemaps',
  tags: ['TileLayer', 'Tileset', 'TilesetGroup', 'setCell', 'PlacedTileLayer', 'addTile', 'firstgid', 'mergeGridRects'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
