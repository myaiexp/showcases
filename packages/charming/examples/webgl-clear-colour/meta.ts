// charming example: WebGL clear colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WebGL clear colour',
  summary:
    'cm.clear paints the whole WebGL canvas with one colour, and every frame starts with it. The colour here sweeps round the hue wheel, and every few seconds the clear turns "transparent" so the page behind the canvas shows through. Unlike the canvas renderer, a clear replaces what was there, so it leaves no trails.',
  section: 'WebGL',
  tags: ['cm.clear', 'fill', 'cm.webgl', 'transparent'],
  docs: ['repo/docs/webgl.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
