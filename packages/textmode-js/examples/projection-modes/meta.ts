// textmode-js example: Perspective and orthographic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Perspective and orthographic',
  summary:
    'Six identical boxes recede into the distance. perspective() with an adjustable field of view makes the far ones smaller, while ortho() keeps them all the same size. The projection is chosen inside draw() because it resets every frame.',
  section: 'Cameras and Projection',
  tags: ['perspective', 'ortho', 'camera'],
  docs: ['repo/docs/cameras-and-projection.md', 'repo/docs/3d-drawing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
