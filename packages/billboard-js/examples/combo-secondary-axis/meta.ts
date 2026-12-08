// billboard-js example: Combination: Second y Axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Combination: Second y Axis',
  summary:
    'data.axes assigns a series to the y2 axis and axis.y2.show draws it, so a rate and a count with different scales can share one chart.',
  section: 'Combination',
  tags: ['data.axes', 'axis.y2.show', 'bar()', 'spline()'],
  docs: [
    'repo/src/config/Options/data/axis.ts',
    'repo/src/config/Options/axis/y2.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
