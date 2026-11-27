// raylib example: Raymarched scene
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Raymarched scene',
  summary: 'A whole 3D world drawn by one full-screen fragment shader: signed-distance shapes, soft shadows, ambient occlusion and a sun. The mouse steers the camera, a held click moves the sun, and raylib supplies time, resolution and camera uniforms.',
  section: 'Shaders',
  tags: ['LoadShader', 'BeginShaderMode', 'SetShaderValue', 'LoadRenderTexture', 'DrawTexturePro', 'GetMouseWheelMove'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
