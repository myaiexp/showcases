// quickdraw example: strokeOutline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'strokeOutline',
  summary:
    'The engine\'s ink maker on its own. strokeOutline takes [x, y, pressure] triplets and returns a filled polygon whose width breathes with pressure or speed. Sliders drive size, thinning, streamline, simulate and taper on a plain canvas, and you can write your own stroke.',
  section: 'Engine exports',
  tags: ['strokeOutline', 'size', 'thinning', 'streamline', 'simulate', 'taper'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/freehand.js', 'repo/packages/core/src/index.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
