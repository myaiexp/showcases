// cesium example: Replacing the material
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Replacing the material',
  summary:
    'CustomShaderMode.REPLACE_MATERIAL: a fragment shader generates the crate\'s whole surface, concentric rings from texCoord_0, and lighting is applied afterwards.',
  section: 'Custom shaders',
  tags: ['CustomShader', 'CustomShaderMode.REPLACE_MATERIAL', 'texCoord_0'],
  docs: [
    'repo/Documentation/CustomShaderGuide/README.md',
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
