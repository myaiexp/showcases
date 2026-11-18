// raylib example: Instanced asteroid belt
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Instanced asteroid belt',
  summary: 'Up to twenty thousand tumbling rocks circle a star, drawn with DrawMeshInstanced: an instancing vertex shader reads each rock\'s matrix from an instanceTransform attribute and a fragment shader lights it from the star. The rock meshes are built by hand and uploaded with UploadMesh.',
  section: 'Shaders',
  tags: ['DrawMeshInstanced', 'GetShaderLocationAttrib', 'UploadMesh', 'LoadMaterialDefault', 'MatrixRotate', 'DrawBillboard', 'BeginBlendMode'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
