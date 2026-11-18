// raylib example: Julia set
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Julia set',
  summary: 'A fragment-shader fractal with smooth escape-time colouring and a cosine palette. The mouse picks the Julia constant on a small Mandelbrot map, the wheel zooms under the cursor, and raylib feeds the shader its uniforms every frame.',
  section: 'Shaders',
  tags: ['LoadShader', 'BeginShaderMode', 'SetShaderValue', 'GetShaderLocation', 'DrawRectangleRec', 'GetMouseWheelMove'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
