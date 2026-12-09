// tsparticles example: Canvas mask: gradient ring
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Canvas mask: gradient ring',
  summary:
    'With override.color on, each particle takes the colour of its pixel: here a gradient ring painted on a canvas, passed as a data: URL, with the pixels filtered by alpha.',
  section: 'Plugins',
  tags: ['canvasMask.image', 'canvasMask.scale', 'canvasMask.pixels.filter', 'canvasMask.override.color'],
  docs: ['repo/markdown/Options/Plugins/CanvasMask.md', 'repo/plugins/canvasMask/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
