// raylib example: X-ray vision
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'X-ray vision',
  summary: 'A heist floor plan where gems and guards behind walls glow through as silhouettes: draw order with the depth test and depth mask switched off, and a culling toggle that makes the near wall vanish like a dollhouse.',
  section: 'rlgl',
  tags: ['rlDisableDepthTest', 'rlDisableDepthMask', 'rlEnableDepthTest', 'rlDisableBackfaceCulling', 'rlSetCullFace', 'GetRayCollisionBox', 'BLEND_ADDITIVE'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
