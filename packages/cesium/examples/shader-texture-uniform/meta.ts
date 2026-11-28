// cesium example: Texture uniforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Texture uniforms',
  summary:
    'A UniformType.SAMPLER_2D uniform holding a TextureUniform, created from a canvas data URI, sampled with texCoord_0 in the fragment shader and scrolled by u_time.',
  section: 'Custom shaders',
  tags: ['CustomShader', 'TextureUniform', 'UniformType.SAMPLER_2D', 'texCoord_0'],
  docs: [
    'repo/Documentation/CustomShaderGuide/README.md',
    'repo/packages/engine/Source/Scene/Model/TextureUniform.js',
    'repo/packages/engine/Source/Scene/Model/Model.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
