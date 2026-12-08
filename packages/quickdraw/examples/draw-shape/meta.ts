// quickdraw example: drawShape on Your Canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'drawShape on Your Canvas',
  summary:
    'drawShape paints one record into any 2d canvas context, no editor involved. Twelve thumbnails show every shape type in either theme, with the ghost option the eraser uses; hover one to ghost it. Image records read their pixels from a store.',
  section: 'Engine exports',
  tags: ['drawShape', 'pageBounds', 'THEMES', 'Store', 'ghost'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/shapes.js', 'repo/packages/core/src/index.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
