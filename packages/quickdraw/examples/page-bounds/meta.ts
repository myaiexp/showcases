// quickdraw example: Page Bounds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Page Bounds',
  summary:
    'Four rotating shapes drawn with drawShape, each boxed twice: localBounds in dashed blue never turns, pageBounds in orange is the axis-aligned box of the rotated shape and swells and shrinks as it spins. A slider takes over the rotation.',
  section: 'Engine exports',
  tags: ['localBounds', 'pageBounds', 'drawShape', 'rot'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/shapes.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
