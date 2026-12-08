// textmode-js example: Six 3D primitives
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Six 3D primitives',
  summary:
    'A box, sphere, torus, cone, cylinder and ellipsoid tumble side by side, each drawn as a mesh of character cells with its own glyph and lit by one point light. A slider sets the spin speed.',
  section: '3D Drawing',
  tags: ['box', 'sphere', 'torus', 'cone', 'cylinder', 'ellipsoid', 'push/pop'],
  docs: ['repo/docs/3d-drawing.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
