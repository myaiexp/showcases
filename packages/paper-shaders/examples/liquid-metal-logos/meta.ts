// Paper Shaders example: Liquid Metal: processed logos
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Liquid Metal: processed logos',
  summary:
    'An image is first run through toProcessedLiquidMetal(), which turns its alpha shape into a distance-like map, then the PNG blob is loaded and passed as u_image. Each box is a different painted logo; the selects in the panel process another.',
  section: 'Shapes & light',
  tags: ['liquidMetalFragmentShader', 'ShaderMount', 'toProcessedLiquidMetal', 'u_image'],
  docs: [
    'repo/packages/shaders/src/shaders/liquid-metal.ts',
    'repo/packages/shaders-react/src/shaders/liquid-metal.tsx',
    'repo/docs/src/shader-defs/liquid-metal-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
