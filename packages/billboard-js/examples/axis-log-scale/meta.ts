// billboard-js example: Log Scale Axes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Log Scale Axes',
  summary:
    'Both axes set to type log: each tick is ten times the last, so values that span several orders of magnitude stay readable.',
  section: 'Axis',
  tags: ['axis.x.type', 'axis.y.type', 'log'],
  docs: [
    'repo/src/config/Options/axis/x.ts',
    'repo/src/config/Options/axis/y.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
