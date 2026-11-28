// Paper Shaders example: God Rays: spotty
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'God Rays: spotty',
  summary:
    'spotty is described as the length of the rays: low values give long streaks, high values short bursts. Three boxes show 0.05, 0.4 and 0.9.',
  section: 'Shapes & light',
  tags: ['godRaysFragmentShader', 'ShaderMount', 'setUniforms', 'u_spotty'],
  docs: [
    'repo/packages/shaders/src/shaders/god-rays.ts',
    'repo/packages/shaders-react/src/shaders/god-rays.tsx',
    'repo/docs/src/shader-defs/god-rays-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
