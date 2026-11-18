// raylib example: Sprite animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sprite animation',
  summary: 'An eight-frame walk cycle of a small character, painted into one sprite sheet with Image drawing calls, played back with DrawTextureRec, mirrored with a negative source width, and scaled up with DrawTexturePro at a speed you control.',
  section: 'Textures',
  tags: ['DrawTextureRec', 'DrawTexturePro', 'ImageDrawLineEx', 'ImageDrawImage', 'SetTextureFilter', 'GenImageColor'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
