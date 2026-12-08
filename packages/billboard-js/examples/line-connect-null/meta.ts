// billboard-js example: Line: connectNull
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line: connectNull',
  summary:
    'A null in a series breaks the line. line.connectNull joins the points on either side of the gap.',
  section: 'Line & Spline',
  tags: ['line.connectNull', 'null data'],
  docs: [
    'repo/src/config/Options/shape/line.ts',
    'repo/src/config/Options/common/title.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
