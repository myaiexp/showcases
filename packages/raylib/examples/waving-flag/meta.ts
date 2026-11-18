// raylib example: Waving flag
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Waving flag',
  summary: 'A subdivided GenMeshPlane becomes cloth in the vertex shader: travelling waves pinned at the pole, with normals rebuilt from the displaced neighbours so the folds catch the light. Three flags are painted into images with the Image drawing functions.',
  section: 'Shaders',
  tags: ['GenMeshPlane', 'LoadModelFromMesh', 'LoadShader', 'DrawModelEx', 'rlDisableBackfaceCulling', 'ImageDrawTriangle', 'LoadTextureFromImage'],
  docs: ['repo/src/raylib.h', 'repo/src/rlgl.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
