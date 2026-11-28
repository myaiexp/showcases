// Paper Shaders example: Liquid Metal: repetition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Liquid Metal: repetition',
  summary:
    'repetition is the density of the stripe pattern. Three boxes show 1, 4 and 10 on the diamond shape.',
  section: 'Shapes & light',
  tags: ['liquidMetalFragmentShader', 'ShaderMount', 'setUniforms', 'u_repetition'],
  docs: [
    'repo/packages/shaders/src/shaders/liquid-metal.ts',
    'repo/packages/shaders-react/src/shaders/liquid-metal.tsx',
    'repo/docs/src/shader-defs/liquid-metal-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
