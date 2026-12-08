// quickdraw example: Arrows and Lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arrows and Lines',
  summary:
    'The bend prop curves an arrow or a line from one control number. Four arrows in sizes s to xl and three lines in solid, dashed and dotted sway on a sine wave, all written in a single store transaction per frame.',
  section: 'Engine exports',
  tags: ['arrow', 'line', 'bend', 'dash', 'size', 'store.update'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/shapes.js', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
