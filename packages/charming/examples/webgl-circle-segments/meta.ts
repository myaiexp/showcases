// charming example: WebGL circle segments
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'WebGL circle segments',
  summary:
    'A WebGL circle is a ring of 100 segments by default. The count option sets the number of segments, so 3 makes a triangle, 4 a diamond and 6 a hexagon. Count is a single number for the whole append, so it is passed through cm.constant.',
  section: 'WebGL',
  tags: ['cm.circle', 'count', 'cm.constant', 'cm.webgl'],
  docs: ['repo/docs/webgl.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
