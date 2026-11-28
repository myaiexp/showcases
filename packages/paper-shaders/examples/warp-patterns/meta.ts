// Paper Shaders example: Warp: base patterns
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Warp: base patterns',
  summary:
    'The three base patterns the warp is applied to: checks, stripes and a split edge. Same colours, distortion and swirl; only u_shape differs.',
  section: 'Patterns',
  tags: ['warpFragmentShader', 'ShaderMount', 'u_shape', 'WarpPatterns'],
  docs: [
    'repo/packages/shaders/src/shaders/warp.ts',
    'repo/packages/shaders-react/src/shaders/warp.tsx',
    'repo/docs/src/shader-defs/warp-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
