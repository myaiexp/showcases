// Paper Shaders example: Smoke Ring: inner shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Smoke Ring: inner shape',
  summary:
    'innerShape controls the ring inner fill (it needs radius above 0): 0 leaves a hollow ring, higher values pull smoke toward the centre. Three boxes show 0, 1 and 4.',
  section: 'Shapes & light',
  tags: ['smokeRingFragmentShader', 'ShaderMount', 'setUniforms', 'u_innerShape'],
  docs: [
    'repo/packages/shaders/src/shaders/smoke-ring.ts',
    'repo/packages/shaders-react/src/shaders/smoke-ring.tsx',
    'repo/docs/src/shader-defs/smoke-ring-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
