// raylib example: Poster generator
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Poster generator',
  summary: 'Film posters composed from a seed entirely inside one Image: gradients, circles, triangles and text with the ImageDraw calls, a checked pattern enlarged with ImageResizeNN, Perlin grain enlarged with ImageResize and laid on with ImageDrawImage. Press a key for a new one.',
  section: 'Textures',
  tags: ['ImageDrawRectangle', 'ImageDrawCircle', 'ImageDrawText', 'ImageDrawImage', 'ImageResize', 'SetRandomSeed'],
  docs: ['repo/src/raylib.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
