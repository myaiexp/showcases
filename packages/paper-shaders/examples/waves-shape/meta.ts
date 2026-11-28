// Paper Shaders example: Waves: shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Waves: shape',
  summary:
    'u_shape runs from 0 to 3: a zigzag at 0, a sine wave at 1, irregular waves at 2 and 3, with every value in between a blend of its neighbours.',
  section: 'Patterns',
  tags: ['wavesFragmentShader', 'ShaderMount', 'setUniforms', 'u_shape'],
  docs: [
    'repo/packages/shaders/src/shaders/waves.ts',
    'repo/packages/shaders-react/src/shaders/waves.tsx',
    'repo/docs/src/shader-defs/waves-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
