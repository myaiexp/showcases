// Paper Shaders example: God Rays: center glow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'God Rays: center glow',
  summary:
    'midIntensity is the brightness of the glow in the centre and midSize its size (0.3 here); both need to be above 0. Three boxes show midIntensity 0, 0.5 and 1.',
  section: 'Shapes & light',
  tags: ['godRaysFragmentShader', 'ShaderMount', 'setUniforms', 'u_midIntensity'],
  docs: [
    'repo/packages/shaders/src/shaders/god-rays.ts',
    'repo/packages/shaders-react/src/shaders/god-rays.tsx',
    'repo/docs/src/shader-defs/god-rays-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
