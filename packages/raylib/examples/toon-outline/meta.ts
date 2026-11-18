// raylib example: Toon shading
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Toon shading',
  summary: 'Cel shading in two passes: a fragment shader cuts the lighting into flat bands with a hard highlight and rim, and an inverted hull (the same meshes pushed out along their normals and drawn with front faces culled through rlgl) inks the outlines.',
  section: 'Shaders',
  tags: ['LoadShader', 'DrawMesh', 'LoadMaterialDefault', 'rlSetCullFace', 'GenMeshKnot', 'SetShaderValue', 'BeginMode3D'],
  docs: ['repo/src/raylib.h', 'repo/src/rlgl.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
