// Paper Shaders example: Gem Smoke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gem Smoke',
  summary:
    'A fluid smoke shape behind and inside a built-in shape or a processed logo. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Shapes & light',
  tags: ['gemSmokeFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_shape', 'u_colors', 'u_colorBack', 'u_innerDistortion', 'u_outerDistortion', 'u_outerGlow', 'u_innerGlow', 'u_colorInner'],
  docs: [
    'repo/packages/shaders/src/shaders/gem-smoke.ts',
    'repo/packages/shaders-react/src/shaders/gem-smoke.tsx',
    'repo/docs/src/shader-defs/gem-smoke-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
