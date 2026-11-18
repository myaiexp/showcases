// raylib example: Mandelbrot explorer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mandelbrot explorer',
  summary: 'The Mandelbrot set computed on the CPU in double precision straight into a pixel buffer, then uploaded band by band with UpdateTextureRec so you watch each new view sweep down the screen. Click to zoom in, right click to zoom out.',
  section: 'Textures',
  tags: ['UpdateTexture', 'UpdateTextureRec', 'ColorFromHSV', 'DrawTexturePro', 'TEXTURE_FILTER_BILINEAR', 'GetTime'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
