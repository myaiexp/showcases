// Paper Shaders example: Paper Texture: crumples
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Paper Texture: crumples',
  summary:
    'crumples is the strength of crumpled-paper shading (crumpleCount cells, 6 here). Three boxes show 0, 0.5 and 1 with the other effects zeroed.',
  section: 'Image filters',
  tags: ['paperTextureFragmentShader', 'ShaderMount', 'setUniforms', 'u_crumples'],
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
