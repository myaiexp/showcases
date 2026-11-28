// Paper Shaders example: Waves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Waves',
  summary:
    'A static line pattern from sharp zigzags to smooth flowing waves. The 4 presets the React package ships are one setUniforms() call each; the panel edits every documented parameter live, and a card turns the still picture slowly.',
  section: 'Patterns',
  tags: ['wavesFragmentShader', 'ShaderMount', 'setUniforms', 'u_colorFront', 'u_colorBack', 'u_shape', 'u_frequency', 'u_amplitude', 'u_spacing', 'u_proportion', 'u_softness'],
  docs: [
    'repo/packages/shaders/src/shaders/waves.ts',
    'repo/packages/shaders-react/src/shaders/waves.tsx',
    'repo/docs/src/shader-defs/waves-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
