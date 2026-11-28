// Paper Shaders example: Liquid Metal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Liquid Metal',
  summary:
    'A liquid metal material over a built-in shape or a processed logo. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Shapes & light',
  tags: ['liquidMetalFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorTint', 'u_shape', 'u_repetition', 'u_softness', 'u_shiftRed', 'u_shiftBlue', 'u_distortion'],
  docs: [
    'repo/packages/shaders/src/shaders/liquid-metal.ts',
    'repo/packages/shaders-react/src/shaders/liquid-metal.tsx',
    'repo/docs/src/shader-defs/liquid-metal-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
