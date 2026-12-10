// phaser example: Tilemap: Layers and Parallax
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tilemap: Layers and Parallax',
  summary:
    'Two layers from one tilemap sit at different depths with different scroll factors, so the far water layer drifts slower than the near terrain layer while the camera pans.',
  section: 'Tilemaps',
  tags: ['createBlankLayer', 'setScrollFactor', 'setDepth', 'cameras.main.scrollX'],
  docs: ['repo/skills/tilemaps/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
