// phaser example: Tilemap: TilemapGPULayer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tilemap: TilemapGPULayer',
  summary:
    'createLayer with gpu true renders a huge 512 by 512 tile map as a single shader quad. The camera zooms between close and far while panning, and the cost stays flat because it is per pixel, not per tile.',
  section: 'Tilemaps',
  tags: ['createLayer gpu', 'TilemapGPULayer', 'generateLayerDataTexture', 'cameras.main.zoom'],
  docs: ['repo/skills/tilemaps/SKILL.md', 'repo/skills/v4-new-features/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
