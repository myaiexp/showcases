// quickdraw example: hitShape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'hitShape',
  summary:
    'hitShape tests one point against one shape record, with a tolerance in page pixels, and needs no editor. A probe moves over a sample board drawn with drawShape on a plain canvas, and every shape that accepts the point is boxed.',
  section: 'Engine exports',
  tags: ['hitShape', 'drawShape', 'pageBounds', 'tolerance'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/shapes.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
