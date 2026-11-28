// Paper Shaders example: Fluted Glass: blur
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fluted Glass: blur',
  summary:
    'blur softens the picture inside each rib, from clear glass to frosted. Three boxes show 0, 0.4 and 1.',
  section: 'Image filters',
  tags: ['flutedGlassFragmentShader', 'ShaderMount', 'setUniforms', 'u_blur'],
  docs: [
    'repo/packages/shaders/src/shaders/fluted-glass.ts',
    'repo/packages/shaders-react/src/shaders/fluted-glass.tsx',
    'repo/docs/src/shader-defs/fluted-glass-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
