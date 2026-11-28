// Paper Shaders example: Smoke Ring
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Smoke Ring',
  summary:
    'A radial gradient shaped with layered noise into a smoky ring. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Shapes & light',
  tags: ['smokeRingFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorBack', 'u_thickness', 'u_radius', 'u_innerShape', 'u_noiseIterations', 'u_noiseScale'],
  docs: [
    'repo/packages/shaders/src/shaders/smoke-ring.ts',
    'repo/packages/shaders-react/src/shaders/smoke-ring.tsx',
    'repo/docs/src/shader-defs/smoke-ring-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
