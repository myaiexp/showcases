// Paper Shaders example: Neuro Noise
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Neuro Noise',
  summary:
    'Glowing, web-like neural lines in three colours. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Noise',
  tags: ['neuroNoiseFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorFront', 'u_colorMid', 'u_colorBack', 'u_brightness', 'u_contrast'],
  docs: [
    'repo/packages/shaders/src/shaders/neuro-noise.ts',
    'repo/packages/shaders-react/src/shaders/neuro-noise.tsx',
    'repo/docs/src/shader-defs/neuro-noise-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
