// cesium example: Vertex displacement
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vertex displacement',
  summary:
    'A CustomShader vertexShaderText moves every vertex of a sphere along its normalMC by a travelling wave, then the PBR fragment stage lights the new shape.',
  section: 'Custom shaders',
  tags: ['CustomShader', 'vertexShaderText', 'czm_modelVertexOutput', 'normalMC', 'LightingModel.PBR'],
  docs: [
    'repo/Documentation/CustomShaderGuide/README.md',
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
