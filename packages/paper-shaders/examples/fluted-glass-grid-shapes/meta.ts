// Paper Shaders example: Fluted Glass: grid shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fluted Glass: grid shapes',
  summary:
    'shape lays the ribs out as straight lines, waves, zigzags, irregular lines or a pattern (GlassGridShapes). Three boxes show lines, wave and zigzag with the Default preset.',
  section: 'Image filters',
  tags: ['flutedGlassFragmentShader', 'ShaderMount', 'setUniforms', 'u_shape'],
  docs: [
    'repo/packages/shaders/src/shaders/fluted-glass.ts',
    'repo/packages/shaders-react/src/shaders/fluted-glass.tsx',
    'repo/docs/src/shader-defs/fluted-glass-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
