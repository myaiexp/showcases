// Paper Shaders example: Warp: swirl
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Warp: swirl',
  summary:
    'u_swirl is the strength of the layered swirl passes (u_swirlIterations of them). At 0 only the noise distortion bends the checks, at 1 they wind into a whirlpool.',
  section: 'Patterns',
  tags: ['warpFragmentShader', 'ShaderMount', 'setUniforms', 'u_swirl', 'u_swirlIterations'],
  docs: [
    'repo/packages/shaders/src/shaders/warp.ts',
    'repo/packages/shaders-react/src/shaders/warp.tsx',
    'repo/docs/src/shader-defs/warp-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
