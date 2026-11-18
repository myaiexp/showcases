// raylib example: Mesh turntable
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mesh turntable',
  summary: 'Every GenMesh shape on its own pedestal under an orbit camera: solid with a generated checker texture and a custom shader, or as a wireframe drawn edge by edge (WebGL has no wire mode), with GetMeshBoundingBox boxes and ray picking.',
  section: 'Models',
  tags: ['GenMeshTorus', 'GenMeshKnot', 'GetMeshBoundingBox', 'DrawBoundingBox', 'GetRayCollisionBox', 'GetWorldToScreen', 'DrawLine3D'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
