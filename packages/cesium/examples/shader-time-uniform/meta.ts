// cesium example: Custom shader with a time uniform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom shader with a time uniform',
  summary:
    'A CustomShader with float uniforms u_time and u_bands: an UNLIT fragment shader reads positionMC and draws bands that scroll up a sphere, driven by setUniform.',
  section: 'Custom shaders',
  tags: ['CustomShader', 'UniformType.FLOAT', 'setUniform', 'LightingModel.UNLIT', 'positionMC'],
  docs: [
    'repo/Documentation/CustomShaderGuide/README.md',
    'repo/packages/engine/Source/Scene/Model/Model.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
