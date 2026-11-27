// raylib example: Immediate-mode ribbons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Immediate-mode ribbons',
  summary: 'Glowing ribbons trail eight knot-shaped emitters, every triangle submitted by hand with rlBegin, rlColor4ub and rlVertex3f, either always facing the camera or as twisting flat strips.',
  section: 'rlgl',
  tags: ['rlBegin', 'rlVertex3f', 'rlColor4ub', 'RL_TRIANGLES', 'rlDisableDepthMask', 'rlDisableBackfaceCulling', 'BLEND_ADDITIVE'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
