// charming example: WebGL rect bars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WebGL rect bars',
  summary:
    'The WebGL rect takes x, y, width, height and fill, one instance per datum, all in a single draw call. Here a row of rects is driven by a few sine waves to make a live equaliser.',
  section: 'WebGL',
  tags: ['cm.rect', 'x', 'y', 'width', 'height', 'fill', 'cm.webgl'],
  docs: ['repo/docs/webgl.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
