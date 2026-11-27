// raylib example: Quad batch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quad batch',
  summary: 'An animated mosaic of thousands of glyph quads from a code-drawn atlas, every vertex submitted by hand with rlSetTexture, rlBegin(RL_QUADS), rlTexCoord2f and rlVertex2f, with rlCheckRenderBatchLimit handling the 8192-quad batches.',
  section: 'rlgl',
  tags: ['rlSetTexture', 'rlBegin', 'RL_QUADS', 'rlTexCoord2f', 'rlVertex2f', 'rlCheckRenderBatchLimit', 'GenImageColor'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
