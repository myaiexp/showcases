// raylib example: Post-processing stack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Post-processing stack',
  summary: 'A neon 3D scene is rendered into a RenderTexture and then run through a chain of fragment shaders (pixelate, glow, chromatic fringe, CRT, vignette) that you toggle with the number keys, ping-ponging between two render textures.',
  section: 'Shaders',
  tags: ['LoadRenderTexture', 'BeginTextureMode', 'BeginShaderMode', 'DrawTextureRec', 'LoadShader', 'SetTextureFilter', 'DrawModelWiresEx'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
