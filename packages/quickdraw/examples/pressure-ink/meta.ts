// quickdraw example: Pressure Ink
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pressure Ink',
  summary:
    'Four freehand strokes written live point by point: a stylus line whose width swells with pressure, one that presses harder as it goes, a mouse line that thins where the hand speeds up, and an even-width dashed line.',
  section: 'Highlights',
  tags: ['draw record', 'pts', 'isPen', 'done', 'dash', 'store.update'],
  docs: [
    'repo/README.md',
    'repo/apps/docs/content/data-model.mdx',
    'repo/packages/core/src/freehand.js',
    'repo/packages/core/src/shapes.js',
    'repo/packages/core/src/editor.js',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
