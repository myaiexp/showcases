// Paper Shaders example: Warp: softness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Warp: softness',
  summary:
    'u_softness is the colour transition sharpness: 0 is a hard edge, 1 a smooth gradient. Live Ink sweeping between ink-cut and smoke.',
  section: 'Patterns',
  tags: ['warpFragmentShader', 'ShaderMount', 'setUniforms', 'u_softness'],
  docs: [
    'repo/packages/shaders/src/shaders/warp.ts',
    'repo/packages/shaders-react/src/shaders/warp.tsx',
    'repo/docs/src/shader-defs/warp-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
