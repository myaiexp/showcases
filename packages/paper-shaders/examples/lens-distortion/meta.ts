// Paper Shaders example: Lens Distortion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Lens Distortion',
  summary:
    'An image bent through a row of lenses, with dispersion, swirl and noise. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Image filters',
  tags: ['lensDistortionFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_spread', 'u_bias', 'u_angle', 'u_perspective', 'u_count', 'u_dispersion', 'u_dispersionShift', 'u_dispersionColor'],
  docs: [
    'repo/packages/shaders/src/shaders/lens-distortion.ts',
    'repo/packages/shaders-react/src/shaders/lens-distortion.tsx',
    'repo/docs/src/shader-defs/lens-distortion-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
