// melonjs example: Parallax Tile and Image Layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parallax Tile and Image Layers',
  summary:
    'TileLayer and ImageLayer both take a ratio: 1 scrolls with the world, 0 stays on screen, below 1 lags like a distant backdrop. A camera pans a wide strip and each layer moves at its own pace.',
  section: 'Tilemaps',
  tags: ['TileLayer', 'ImageLayer', 'ratio', 'repeat', 'parallaxOrigin', 'setBounds', 'moveTo'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-tilemaps/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
