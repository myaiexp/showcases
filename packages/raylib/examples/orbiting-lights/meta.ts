// raylib example: Orbiting lights
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Orbiting lights',
  summary: 'Six generated meshes, each a model whose material uses a custom GLSL ES 3.00 shader: Blinn-Phong from three coloured point lights that circle the ring, with a rim light and an orbit camera.',
  section: 'Shaders',
  tags: ['LoadShaderFromMemory', 'SetShaderValueV', 'GenMeshKnot', 'LoadModelFromMesh', 'DrawModelEx', 'BeginMode3D'],
  docs: ['repo/src/raylib.h', 'repo/src/rlgl.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
