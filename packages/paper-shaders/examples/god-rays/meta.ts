// Paper Shaders example: God Rays
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'God Rays',
  summary:
    'Animated rays of light radiating from the centre, blended with up to 5 colours. The 4 presets the React package ships are one setUniforms() call each, plus setSpeed(); the panel edits every documented parameter live.',
  section: 'Shapes & light',
  tags: ['godRaysFragmentShader', 'ShaderMount', 'setUniforms', 'setSpeed', 'u_colors', 'u_colorBack', 'u_colorBloom', 'u_bloom', 'u_intensity', 'u_density', 'u_spotty', 'u_midSize'],
  docs: [
    'repo/packages/shaders/src/shaders/god-rays.ts',
    'repo/packages/shaders-react/src/shaders/god-rays.tsx',
    'repo/docs/src/shader-defs/god-rays-def.ts',
    'repo/docs/src/shader-defs/common-param-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
