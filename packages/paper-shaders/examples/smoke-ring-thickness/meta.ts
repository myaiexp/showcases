// Paper Shaders example: Smoke Ring: thickness
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Smoke Ring: thickness',
  summary:
    'thickness is the width of the ring shape, from 0.01 to 1. Three boxes show 0.05, 0.4 and 1.',
  section: 'Shapes & light',
  tags: ['smokeRingFragmentShader', 'ShaderMount', 'setUniforms', 'u_thickness'],
  docs: [
    'repo/packages/shaders/src/shaders/smoke-ring.ts',
    'repo/packages/shaders-react/src/shaders/smoke-ring.tsx',
    'repo/docs/src/shader-defs/smoke-ring-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
