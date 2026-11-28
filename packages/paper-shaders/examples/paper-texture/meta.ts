// Paper Shaders example: Paper Texture
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Paper Texture',
  summary:
    'A paper surface with fibres, folds, wrinkles and crumples laid over an image. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['paperTextureFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorPaper', 'u_colorShadow', 'u_blending', 'u_distortion', 'u_clip', 'u_angle', 'u_seed'],
  docs: [
    'repo/packages/shaders/src/shaders/paper-texture.ts',
    'repo/packages/shaders-react/src/shaders/paper-texture.tsx',
    'repo/docs/src/shader-defs/paper-texture-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/docs/src/app/paper-texture-migration/page.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
