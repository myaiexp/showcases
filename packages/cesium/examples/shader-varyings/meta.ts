// cesium example: Varyings between shader stages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Varyings between shader stages',
  summary:
    'A VaryingType.FLOAT declared in varyings is written by the vertex shader from positionMC and read by the fragment shader to colour a ramp and a travelling glow on towers.',
  section: 'Custom shaders',
  tags: ['CustomShader', 'varyings', 'VaryingType.FLOAT', 'vertexShaderText', 'fragmentShaderText'],
  docs: [
    'repo/Documentation/CustomShaderGuide/README.md',
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
