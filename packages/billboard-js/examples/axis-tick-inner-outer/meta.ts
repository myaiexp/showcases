// billboard-js example: Tick Inner and Outer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Tick Inner and Outer',
  summary:
    'tick.inner draws the tick marks inside the plot instead of outside it, and tick.outer false removes the closing mark at each end of the axis line.',
  section: 'Axis',
  tags: ['axis.x.tick.inner', 'axis.y.tick.inner', 'axis.x.tick.outer', 'axis.y.tick.outer'],
  docs: [
    'repo/src/config/Options/axis/x.ts',
    'repo/src/config/Options/axis/y.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
