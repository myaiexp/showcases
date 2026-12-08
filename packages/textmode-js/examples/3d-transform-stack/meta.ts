// textmode-js example: 3D transform stack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: '3D transform stack',
  summary:
    'A glyph planet spins at the centre of the grid with a moon orbiting it and a ring around it. push() and pop() nest transforms so the moon follows the planet\'s frame while the ring does not; sliders tilt the whole system and change the moon\'s speed.',
  section: '3D Drawing',
  tags: ['push', 'pop', 'translate', 'rotateX', 'rotateY', 'sphere', 'torus'],
  docs: ['repo/docs/3d-drawing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
