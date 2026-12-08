// melonjs example: Load a Tiled Map from Inline Data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Load a Tiled Map from Inline Data',
  summary:
    'loader.preload takes a Tiled JSON map as an object in data and its tileset image as a data URI; level.load with async: true then fills the world, and the viewport bounds follow the map.',
  section: 'Tilemaps',
  tags: ['loader.preload', 'tmx', 'level.load', 'async', 'TileMap', 'getCurrentLevel', 'setViewportBounds'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-loading-assets/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
