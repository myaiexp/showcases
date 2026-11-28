// Paper Shaders example: Gem Smoke: processed logos
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gem Smoke: processed logos',
  summary:
    'toProcessedGemSmoke() turns a logo alpha shape into the image the shader reads; smoke then fills the shape and spills around it. Three painted logos on the Fluorescent preset; the panel selects process another.',
  section: 'Shapes & light',
  tags: ['gemSmokeFragmentShader', 'ShaderMount', 'toProcessedGemSmoke', 'u_image'],
  docs: [
    'repo/packages/shaders/src/shaders/gem-smoke.ts',
    'repo/packages/shaders-react/src/shaders/gem-smoke.tsx',
    'repo/docs/src/shader-defs/gem-smoke-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
