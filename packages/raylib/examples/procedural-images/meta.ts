// raylib example: Procedural images
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Procedural images',
  summary: 'Eight textures generated entirely in code with the GenImage family, two of them Perlin tiles regenerated every frame with a drifting offset and re-uploaded with UpdateTexture. Click a tile to enlarge it.',
  section: 'Textures',
  tags: ['GenImagePerlinNoise', 'GenImageCellular', 'GenImageWhiteNoise', 'GenImageGradientRadial', 'UpdateTexture', 'DrawTexturePro'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
