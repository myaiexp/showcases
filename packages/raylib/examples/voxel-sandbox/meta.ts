// raylib example: Voxel sandbox
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Voxel sandbox',
  summary: 'A small block world of DrawCubeV cubes lit by a shader that finds each face from screen-space derivatives; click to place or remove blocks, found with GetRayCollisionBox ray picking. The card builds and digs on its own.',
  section: 'Models',
  tags: ['DrawCubeV', 'GetScreenToWorldRay', 'GetRayCollisionBox', 'DrawCubeWiresV', 'BeginShaderMode', 'DrawRectangleGradientV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
