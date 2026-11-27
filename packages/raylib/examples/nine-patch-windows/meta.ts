// raylib example: Nine-patch windows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Nine-patch windows',
  summary: 'Four draggable, resizable windows whose frames are all stretched from one 48x48 texture painted in code with DrawTextureNPatch, so corners and title bars stay crisp at any size. Three frame skins, content clipped with scissor mode.',
  section: 'Textures',
  tags: ['DrawTextureNPatch', 'NPatchInfo', 'ImageDrawRectangleGradientEx', 'BeginScissorMode', 'LoadTextureFromImage', 'ColorBrightness'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
