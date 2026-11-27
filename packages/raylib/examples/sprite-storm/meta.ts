// raylib example: Sprite storm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sprite storm',
  summary: 'Thousands of sprites cut from a four-shape atlas drawn in code spiral through a vortex that follows the cursor. Every sprite is one DrawTexturePro call, tinted by radius and rotated along its orbit; click to add a thousand more.',
  section: 'Textures',
  tags: ['DrawTexturePro', 'LoadTextureFromImage', 'ImageDrawTriangle', 'ColorFromHSV', 'Vector2Lerp', 'GetFPS'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
