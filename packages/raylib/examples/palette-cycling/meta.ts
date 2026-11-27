// raylib example: Palette cycling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Palette cycling',
  summary: 'An 8-bit landscape drawn as palette indices into an image, seen through a 256-colour palette texture in a fragment shader. Rotating slices of the palette animate a waterfall, river, fire and aurora with no pixel ever changing; a second palette turns dusk into day or night.',
  section: 'Shaders',
  tags: ['LoadShader', 'SetShaderValueV', 'SetShaderValueTexture', 'GenImagePerlinNoise', 'UpdateTexture', 'ColorLerp', 'LoadImageColors'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
