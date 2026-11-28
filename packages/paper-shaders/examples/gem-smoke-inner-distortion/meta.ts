// Paper Shaders example: Gem Smoke: inner distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gem Smoke: inner distortion',
  summary:
    'innerDistortion is the power of the smoke distortion inside the shape (needs innerGlow above 0). Three boxes show 0, 0.5 and 1 on the Fluorescent preset.',
  section: 'Shapes & light',
  tags: ['gemSmokeFragmentShader', 'ShaderMount', 'setUniforms', 'u_innerDistortion'],
  docs: [
    'repo/packages/shaders/src/shaders/gem-smoke.ts',
    'repo/packages/shaders-react/src/shaders/gem-smoke.tsx',
    'repo/docs/src/shader-defs/gem-smoke-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
