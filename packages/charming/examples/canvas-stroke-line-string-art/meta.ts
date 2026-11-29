// charming example: strokeLine string art
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'strokeLine string art',
  summary:
    'cm.strokeLine(context, x1, y1, x2, y2) strokes one line with the context\'s current style. Joining evenly spaced points on two edges makes a curve out of straight lines; the second edge\'s points slide along with time so the envelope sweeps and the hue follows each line.',
  section: 'Canvas',
  tags: ['cm.strokeLine', 'cm.context2d', 'strokeStyle', 'lineWidth'],
  docs: ['repo/docs/canvas.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
