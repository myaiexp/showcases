// raylib example: World-space labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'World-space labels',
  summary: 'A small 3D town with name tags pinned over each building by GetWorldToScreen. Tags vanish behind the camera, fade with distance and dim when a ray test says another building covers them.',
  section: 'Core',
  tags: ['GetWorldToScreen', 'Camera3D', 'GetRayCollisionBox', 'BeginMode3D', 'DrawCubeV', 'Vector3DotProduct'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
