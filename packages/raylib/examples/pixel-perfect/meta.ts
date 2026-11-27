// raylib example: Pixel-perfect retro
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pixel-perfect retro',
  summary: 'A tiny top-down pebble-throwing game is drawn at 200 by 112 into a RenderTexture and scaled up with point filtering, with the mouse mapped back into virtual pixels. A key shows what uneven and bilinear scaling do to it.',
  section: 'Core',
  tags: ['LoadRenderTexture', 'BeginTextureMode', 'DrawTexturePro', 'SetTextureFilter', 'TEXTURE_FILTER_POINT', 'GetMousePosition'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
