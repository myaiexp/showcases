// billboard-js example: Scatter: xs per Series
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scatter: xs per Series',
  summary:
    'data.xs gives each series its own x column, so two scatter clouds can have different x positions instead of sharing one list.',
  section: 'Scatter & Bubble',
  tags: ['data.xs', 'scatter()'],
  docs: [
    'repo/src/config/Options/data/axis.ts',
    'repo/src/config/Options/shape/scatter.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
