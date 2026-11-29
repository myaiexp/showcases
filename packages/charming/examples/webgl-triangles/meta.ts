// charming example: WebGL triangles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WebGL triangles',
  summary:
    'The WebGL triangle takes its three corners as x, y, x1, y1, x2, y2 and a fill. A ring of triangles spins and breathes, each one a shard whose corners come from the datum\'s angle.',
  section: 'WebGL',
  tags: ['cm.triangle', 'x1', 'y1', 'x2', 'y2', 'fill', 'cm.webgl'],
  docs: ['repo/docs/webgl.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
