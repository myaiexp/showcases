// raylib example: Paint
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Paint',
  summary: 'A small paint program on a RenderTexture canvas: round brush, spray can and eraser, twelve colours and adjustable size. Strokes are joined with line segments between frames; the card paints by itself with a ghost hand.',
  section: 'Textures',
  tags: ['LoadRenderTexture', 'BeginTextureMode', 'DrawTextureRec', 'DrawLineEx', 'DrawCircleV', 'GetColor'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
