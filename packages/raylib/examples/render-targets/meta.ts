// raylib example: Render targets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Render targets',
  summary: 'A security desk of six monitors, each showing a live camera on a little town, drawn into its own RenderTexture2D and then textured onto a 3D quad with raw rlgl vertices.',
  section: 'rlgl',
  tags: ['LoadRenderTexture', 'BeginTextureMode', 'rlSetTexture', 'rlTexCoord2f', 'RL_QUADS', 'GetScreenToWorldRay', 'GetRayCollisionQuad'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
