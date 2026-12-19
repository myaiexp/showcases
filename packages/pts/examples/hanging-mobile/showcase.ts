// pts showcase: Hanging mobile
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Hanging mobile',
  summary:
    'A kinetic sculpture hung from one hook: a seeded tree of balanced rods and flat shapes, one Physics body of linked particles. Sweep a finger to blow it, grab a shape and let go.',
  // The library APIs this piece composes.
  tags: ['Physics', 'World', 'Body', 'Particle', 'Group', 'Curve', 'Create.radialPts', 'Polygon', 'Color', 'CanvasSpace'],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: [
    'repo/src/Physics.ts',
    'repo/src/Pt.ts',
    'repo/src/Op.ts',
    'repo/src/Create.ts',
    'repo/src/Color.ts',
    'repo/src/Canvas.ts',
    'repo/docs.md',
  ],
  added: '2026-12-19',
});
