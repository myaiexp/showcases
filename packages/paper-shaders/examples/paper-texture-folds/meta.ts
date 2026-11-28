// Paper Shaders example: Paper Texture: folds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Paper Texture: folds',
  summary:
    'folds is the strength of the fold creases; foldSizeX/Y and foldOffsetX/Y place them. Wrinkles and drops are zeroed so three boxes show folds 0, 0.5 and 1 alone, with no image (u_isImage false).',
  section: 'Image filters',
  tags: ['paperTextureFragmentShader', 'ShaderMount', 'setUniforms', 'u_folds'],
  docs: [
    'repo/packages/shaders/src/shaders/paper-texture.ts',
    'repo/packages/shaders-react/src/shaders/paper-texture.tsx',
    'repo/docs/src/shader-defs/paper-texture-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/docs/src/app/paper-texture-migration/page.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
