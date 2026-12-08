// billboard-js example: Second Y Axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Second Y Axis',
  summary:
    'data.axes assigns a series to y2, and axis.y2.show draws the right-hand axis with its own scale, so two units share one chart.',
  section: 'Axis',
  tags: ['axis.y2.show', 'data.axes', 'axis.y2.tick.format', 'axis.y2.min'],
  docs: [
    'repo/src/config/Options/axis/y2.ts',
    'repo/src/config/Options/data/axis.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
