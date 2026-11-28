// Paper Shaders example: Waves: spacing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Waves: spacing',
  summary:
    'u_spacing is the space between every two wavy lines, from tight rows to wide, sparse ribbons.',
  section: 'Patterns',
  tags: ['wavesFragmentShader', 'ShaderMount', 'setUniforms', 'u_spacing'],
  docs: [
    'repo/packages/shaders/src/shaders/waves.ts',
    'repo/packages/shaders-react/src/shaders/waves.tsx',
    'repo/docs/src/shader-defs/waves-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
