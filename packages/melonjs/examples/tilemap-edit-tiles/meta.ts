// melonjs example: Read and Change Tiles at Run Time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Read and Change Tiles at Run Time',
  summary:
    'A loaded tile layer is a live grid: cellAt reads a cell, getTileProperties reads the tile kind, getTileById builds a tile from a global id and setTile / clearTile change it. A door opens, a floor panel lights up, a wall falls.',
  section: 'Tilemaps',
  tags: ['TMXLayer', 'cellAt', 'getTile', 'setTile', 'clearTile', 'getTileById', 'getTileProperties', 'firstgid', 'getChildByName'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-loading-assets/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
