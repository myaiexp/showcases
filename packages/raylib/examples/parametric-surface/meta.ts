// raylib example: Parametric surface
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Parametric surface',
  summary: 'A mesh filled in by hand (vertices, normals, colours, indices) and uploaded dynamic, then rewritten every frame with UpdateMeshBuffer as five parametric shapes morph into each other, lit two-sided by a custom shader.',
  section: 'Models',
  tags: ['UploadMesh', 'UpdateMeshBuffer', 'LoadModelFromMesh', 'ColorFromHSV', 'rlDisableBackfaceCulling', 'DrawLine3D'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
