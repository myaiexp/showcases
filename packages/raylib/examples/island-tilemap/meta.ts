// raylib example: Island tilemap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Island tilemap',
  summary: 'Perlin noise is read back with LoadImageColors and turned into water, sand, grass, forest and rock; each kind has several variants in a tile atlas painted in code. A Camera2D scrolls the 128x128 island and a minimap texture shows where you are.',
  section: 'Textures',
  tags: ['GenImagePerlinNoise', 'LoadImageColors', 'DrawTextureRec', 'Camera2D', 'ImageDrawPixel', 'GetMouseDelta'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
