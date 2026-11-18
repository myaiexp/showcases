// raylib example: Water ripples
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Water ripples',
  summary: 'A koi pond: a wave-equation heightfield is simulated on the CPU, uploaded as a texture every frame, and a fragment shader refracts the pool floor through it with specular glints. Click or drag to make ripples; the fish come to look.',
  section: 'Shaders',
  tags: ['LoadShader', 'SetShaderValueTexture', 'UpdateTexture', 'LoadRenderTexture', 'BeginTextureMode', 'GenImageChecked', 'ImageDrawCircleLines'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
