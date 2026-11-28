// Paper Shaders example: Paper Texture: distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Paper Texture: distortion',
  summary:
    'With an image, the paper bends the picture beneath it; distortion (-1 to 1) sets how far and which way. Three boxes show -1, 0 and 1 over a painted landscape.',
  section: 'Image filters',
  tags: ['paperTextureFragmentShader', 'ShaderMount', 'setUniforms', 'u_distortion'],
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
