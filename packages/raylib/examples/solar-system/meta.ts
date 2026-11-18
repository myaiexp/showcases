// raylib example: Solar system
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Solar system',
  summary: 'Planets and moons on orbits built by chaining translate and rotate matrices, drawn with one sphere model through DrawModelEx with generated planet textures, a sun-lit shader, DrawCircle3D orbits and rings, trails and GetWorldToScreen labels.',
  section: 'Models',
  tags: ['MatrixMultiply', 'DrawModelEx', 'DrawCircle3D', 'GetWorldToScreen', 'GetRayCollisionSphere', 'GenImagePerlinNoise', 'BLEND_ADDITIVE'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
