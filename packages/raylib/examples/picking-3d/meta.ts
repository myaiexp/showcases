// raylib example: 3D picking
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: '3D picking',
  summary: 'Boxes, spheres and meshes on a ground plane, picked with the ray from GetScreenToWorldRay. Each shape uses its own ray test, hovered objects lift, and dragging slides along a quad tested the same way.',
  section: 'Core',
  tags: ['GetScreenToWorldRay', 'GetRayCollisionBox', 'GetRayCollisionSphere', 'GetRayCollisionMesh', 'GetRayCollisionQuad', 'GetMeshBoundingBox'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
