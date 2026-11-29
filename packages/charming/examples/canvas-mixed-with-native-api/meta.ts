// charming example: Charming helpers mixed with the native 2D API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Charming helpers mixed with the native 2D API',
  summary:
    'context2d returns a plain CanvasRenderingContext2D, so Charming\'s helpers and the native API share one context. A neon clock uses native shadowBlur, save/translate/rotate and fillText together with strokeCircle, strokeLine, fillCircle and cssFont, and tells the real time.',
  section: 'Canvas',
  tags: ['cm.context2d', 'cm.strokeCircle', 'cm.strokeLine', 'cm.cssFont', 'shadowBlur', 'native 2D API'],
  docs: ['repo/docs/canvas.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
