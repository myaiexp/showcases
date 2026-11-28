// Paper Shaders example: Spiral
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Spiral',
  summary:
    'A single-colour spiral that morphs from crisp geometry to whirlpools and wavy rings. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Patterns',
  tags: ['spiralFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colorBack', 'u_colorFront', 'u_density', 'u_distortion', 'u_strokeWidth', 'u_strokeTaper', 'u_strokeCap', 'u_noiseFrequency', 'u_noise', 'u_softness'],
  docs: [
    'repo/packages/shaders/src/shaders/spiral.ts',
    'repo/packages/shaders-react/src/shaders/spiral.tsx',
    'repo/docs/src/shader-defs/spiral-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
