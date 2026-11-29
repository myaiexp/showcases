// charming example: Pretext text in a path, drawn on Canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pretext text in a path, drawn on Canvas',
  summary:
    'cm.layoutTextInPath flows a string through a closed path and returns fragments with a position and an angle in degrees. Each fragment is drawn with save, translate, rotate and fillText on a context2d canvas. The circle breathes and the layout is recomputed every frame.',
  section: 'Pretext',
  tags: ['cm.layoutTextInPath', 'cm.pathCircle', 'cm.context2d', 'texts', 'angle', 'fillText'],
  docs: ['repo/docs/pretext.md', 'repo/docs/canvas.md', 'repo/docs/path.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
