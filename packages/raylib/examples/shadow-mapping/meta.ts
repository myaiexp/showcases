// raylib example: Shadow mapping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shadow mapping',
  summary: 'A moving sun draws the scene into a depth texture through a framebuffer built with rlgl (rlLoadFramebuffer, rlLoadTextureDepth, rlFramebufferAttach); the lit shader then compares each pixel against the map, with hard or PCF-filtered edges. The depth map is shown in the corner.',
  section: 'Shaders',
  tags: ['rlLoadFramebuffer', 'rlLoadTextureDepth', 'rlFramebufferAttach', 'BeginTextureMode', 'rlGetMatrixProjection', 'SetShaderValueMatrix', 'DrawMesh'],
  docs: ['repo/src/raylib.h', 'repo/src/rlgl.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
