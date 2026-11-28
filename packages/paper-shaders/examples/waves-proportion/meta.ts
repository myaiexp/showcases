// Paper Shaders example: Waves: proportion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Waves: proportion',
  summary:
    'u_proportion is the blend point between the two colours, so it sets how thick the lines are; u_softness fades the edge.',
  section: 'Patterns',
  tags: ['wavesFragmentShader', 'ShaderMount', 'u_proportion', 'u_softness'],
  docs: [
    'repo/packages/shaders/src/shaders/waves.ts',
    'repo/packages/shaders-react/src/shaders/waves.tsx',
    'repo/docs/src/shader-defs/waves-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
