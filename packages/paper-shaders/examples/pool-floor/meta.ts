// Paper Shaders example: pool tiles under the water filter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pool floor',
  summary:
    'The water shader as an image filter over a tile mosaic painted in code: the image ripples under the surface while caustic light and highlights drift across it, which reads as the bottom of a swimming pool on a sunny day.',
  section: 'Highlights',
  tags: ['waterFragmentShader', 'u_image', 'u_caustic', 'u_waves', 'u_highlights', 'mipmaps'],
  docs: [
    'repo/packages/shaders/src/shaders/water.ts',
    'repo/packages/shaders-react/src/shaders/water.tsx',
    'repo/docs/src/shader-defs/water-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
