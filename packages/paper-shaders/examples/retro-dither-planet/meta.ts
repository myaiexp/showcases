// Paper Shaders example: a dithered sphere on a retro game screen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Retro dithered planet',
  summary:
    'The dithering shader in two handheld-console greens: its sphere shape turns into a lit, spinning planet made of ordered-dither dots. Pick the dither matrix (random, 2x2, 4x4, 8x8) and the cell size in CSS pixels; a card cycles the matrices.',
  section: 'Highlights',
  tags: ['ditheringFragmentShader', 'DitheringShapes', 'DitheringTypes', 'u_pxSize', 'u_colorFront', 'u_colorBack'],
  docs: [
    'repo/packages/shaders/src/shaders/dithering.ts',
    'repo/packages/shaders-react/src/shaders/dithering.tsx',
    'repo/docs/src/shader-defs/dithering-def.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
