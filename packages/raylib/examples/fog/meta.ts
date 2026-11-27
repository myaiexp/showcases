// raylib example: Fog
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fog',
  summary: 'An endless pine forest of generated meshes whose haze a fragment shader works out per pixel from the distance and height along the view ray. Five weather presets, with density and height falloff under your control.',
  section: 'Shaders',
  tags: ['LoadShader', 'DrawMesh', 'GenMeshCone', 'GenMeshCylinder', 'LoadMaterialDefault', 'SetShaderValue', 'DrawRectangleGradientV'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
