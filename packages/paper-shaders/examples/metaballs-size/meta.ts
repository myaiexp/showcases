// Paper Shaders example: Metaballs: size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Metaballs: size',
  summary:
    'size scales every ball: small balls stay apart, large ones fuse into one blob. Three boxes show 0.2, 0.55 and 0.9.',
  section: 'Shapes & light',
  tags: ['metaballsFragmentShader', 'ShaderMount', 'setUniforms', 'u_size'],
  docs: [
    'repo/packages/shaders/src/shaders/metaballs.ts',
    'repo/packages/shaders-react/src/shaders/metaballs.tsx',
    'repo/docs/src/shader-defs/metaballs-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
