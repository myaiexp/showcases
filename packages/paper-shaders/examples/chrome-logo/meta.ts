// Paper Shaders example: a logo rendered in liquid metal
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chrome logo',
  summary:
    'The liquid metal shader on a brand mark. A logo with a transparent background goes through toProcessedLiquidMetal(), whose PNG becomes u_image; the shader then runs stripes of reflected light and red/blue dispersion inside its shape. The mark is a small element of its own next to a plain-text wordmark.',
  section: 'Highlights',
  tags: ['liquidMetalFragmentShader', 'toProcessedLiquidMetal', 'u_image', 'u_isImage', 'mipmaps', 'u_shiftRed', 'u_shiftBlue'],
  docs: [
    'repo/packages/shaders/src/shaders/liquid-metal.ts',
    'repo/packages/shaders-react/src/shaders/liquid-metal.tsx',
    'repo/docs/src/shader-defs/liquid-metal-def.ts',
    'repo/packages/shaders/src/shader-mount.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
