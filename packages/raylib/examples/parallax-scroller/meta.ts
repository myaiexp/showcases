// raylib example: Parallax scroller
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parallax scroller',
  summary: 'A journey through six seamless layers of clouds, mountains, hills, pines, ground and grass, each a repeating texture scrolled at its own speed through DrawTextureRec source offsets, under a sun and moon cycle that tints the whole scene.',
  section: 'Textures',
  tags: ['SetTextureWrap', 'TEXTURE_WRAP_REPEAT', 'DrawTextureRec', 'GenImageGradientLinear', 'ColorLerp', 'DrawCircleGradient'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
